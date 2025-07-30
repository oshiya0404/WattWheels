const { dbUtils } = require('../db/sqlConfig');
const { v4: uuidv4 } = require('uuid');

const reviewDAO = {
  getAllReviews: async () => {
    try {
      return await dbUtils.all(`
        SELECT r.*, p.name as productName, p.imageUrl as productImageUrl
        FROM reviews r
        JOIN products p ON r.productId = p.id
        ORDER BY r.createdAt DESC
      `);
    } catch (error) {
      console.log('Error getting all reviews:', error);
      throw error;
    }
  },
  
  getReviewById: async (id) => {
    try {
      return await dbUtils.get(`
        SELECT r.*, p.name as productName, p.imageUrl as productImageUrl
        FROM reviews r
        JOIN products p ON r.productId = p.id
        WHERE r.id = ?
      `, [id]);
    } catch (error) {
      console.log('Error getting review by ID:', error);
      throw error;
    }
  },
  
  getReviewsByProductId: async (productId) => {
    try {
      return await dbUtils.all(`
        SELECT r.*, p.name as productName, p.imageUrl as productImageUrl
        FROM reviews r
        JOIN products p ON r.productId = p.id
        WHERE r.productId = ?
        ORDER BY r.createdAt DESC
      `, [productId]);
    } catch (error) {
      console.log('Error getting reviews by product ID:', error);
      throw error;
    }
  },
  
  getReviewsByUserId: async (userId) => {
    try {
      return await dbUtils.all(`
        SELECT r.*, p.name as productName, p.imageUrl as productImageUrl
        FROM reviews r
        JOIN products p ON r.productId = p.id
        WHERE r.userId = ?
        ORDER BY r.createdAt DESC
      `, [userId]);
    } catch (error) {
      console.log('Error getting reviews by user ID:', error);
      throw error;
    }
  },
  
  createReview: async (userId, productId, rating, comment, userName) => {
    try {
      const existingReview = await dbUtils.get(`
        SELECT id FROM reviews WHERE userId = ? AND productId = ?
      `, [userId, productId]);
      
      if (existingReview) {
        return null;
      }
      
      const id = uuidv4();
      const now = new Date().toISOString();
      
      await dbUtils.run(`
        INSERT INTO reviews (id, userId, productId, rating, comment, userName, createdAt, updatedAt)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `, [id, userId, productId, rating, comment, userName, now, now]);
      
      const newReview = await dbUtils.get('SELECT * FROM reviews WHERE id = ?', [id]);
      
      return await reviewDAO.getReviewById(newReview.id);
    } catch (error) {
      console.log('Error creating review:', error);
      throw error;
    }
  },
  
  updateReview: async (id, updates) => {
    try {
      const filteredUpdates = Object.keys(updates)
        .filter(key => !['id', 'createdAt', 'userId', 'productId'].includes(key))
        .reduce((obj, key) => {
          obj[key] = updates[key];
          return obj;
        }, {});
      
      const fields = Object.keys(filteredUpdates).map(key => `${key} = ?`).join(', ');
      const values = Object.values(filteredUpdates);
      values.push(id);
      
      const result = await dbUtils.run(`UPDATE reviews SET ${fields} WHERE id = ?`, values);
      return result.changes > 0 ? await reviewDAO.getReviewById(id) : null;
    } catch (error) {
      console.log('Error updating review:', error);
      throw error;
    }
  },
  
  deleteReview: async (id) => {
    try {
      const review = await reviewDAO.getReviewById(id);
      if (!review) return null;
      
      const result = await dbUtils.run('DELETE FROM reviews WHERE id = ?', [id]);
      return result.changes > 0 ? review : null;
    } catch (error) {
      console.log('Error deleting review:', error);
      throw error;
    }
  },
  
  getProductRatingStats: async (productId) => {
    try {
      const reviewsCount = await dbUtils.get(`
        SELECT COUNT(*) as totalReviews FROM reviews WHERE productId = ?
      `, [productId]);
      
      if (reviewsCount.totalReviews === 0) {
        return {
          averageRating: 0,
          totalReviews: 0,
          ratingCounts: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
        };
      }
      
      const averageResult = await dbUtils.get(`
        SELECT AVG(rating) as averageRating FROM reviews WHERE productId = ?
      `, [productId]);
      
      const ratingCountsResult = await dbUtils.all(`
        SELECT rating, COUNT(*) as count 
        FROM reviews 
        WHERE productId = ? 
        GROUP BY rating
      `, [productId]);
      
      const ratingCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
      ratingCountsResult.forEach(row => {
        ratingCounts[row.rating] = row.count;
      });
      
      const averageRating = Math.round(averageResult.averageRating * 10) / 10;
      
      return {
        averageRating,
        totalReviews: reviewsCount.totalReviews,
        ratingCounts
      };
    } catch (error) {
      throw error;
    }
  },

  // Get recent reviews
  getRecentReviews: async (limit = 10) => {
    try {
      return await dbUtils.all(`
        SELECT r.*, p.name as productName, p.imageUrl as productImageUrl
        FROM reviews r
        JOIN products p ON r.productId = p.id
        ORDER BY r.createdAt DESC
        LIMIT ?
      `, [limit]);
    } catch (error) {
      throw error;
    }
  },

  // Get reviews by rating
  getReviewsByRating: async (rating) => {
    try {
      return await dbUtils.all(`
        SELECT r.*, p.name as productName, p.imageUrl as productImageUrl
        FROM reviews r
        JOIN products p ON r.productId = p.id
        WHERE r.rating = ?
        ORDER BY r.createdAt DESC
      `, [rating]);
    } catch (error) {
      console.log('Error getting reviews by rating:', error);
      throw error;
    }
  }
};

module.exports = reviewDAO; 