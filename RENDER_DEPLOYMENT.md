# WattWheels Deployment Guide for Render

This guide will help you deploy your WattWheels fullstack application to Render.

## ✅ Production-Ready Features

Your application is now configured with:
- **Static Asset Handling**: Images and assets are properly copied during build
- **Production Server**: Configured to listen on 0.0.0.0 for Render deployment
- **Persistent Database**: SQLite database uses Render's persistent disk in production
- **Security**: JWT_SECRET environment variable for secure authentication
- **Health Monitoring**: `/api/health` endpoint for deployment health checks

## Prerequisites

1. Your code is pushed to a GitHub repository
2. You have a Render account (free signup at [render.com](https://render.com))
3. Your project is built and ready (run `npm run build` locally to test)

## Quick Deployment (Recommended)

### Using render.yaml (Infrastructure as Code)

1. **Push your code to GitHub** including the `render.yaml` file in the root directory

2. **Create a new Blueprint on Render:**
   - Go to [Render Dashboard](https://dashboard.render.com)
   - Click "New +" → "Blueprint"
   - Connect your GitHub repository
   - Select your repository and branch
   - Render will automatically detect the `render.yaml` file and deploy with these settings:
     - **Environment**: Node.js production
     - **Build**: `npm install && npm run build`
     - **Start**: `npm run start:prod`
     - **Health Check**: `/api/health`
     - **Persistent Disk**: 1GB for database storage

3. **Automatic Configuration:**
   - `NODE_ENV=production`
   - `PORT=10000`
   - `JWT_SECRET` (auto-generated secure value)

## Manual Deployment (Alternative)

### Manual Web Service Creation

1. **Go to Render Dashboard:**
   - Click "New +" → "Web Service"
   - Connect your GitHub repository

2. **Configure the service:**
   - **Name:** `wattwheels`
   - **Root Directory:** Leave empty (uses project root)
   - **Environment:** `Node`
   - **Region:** `Oregon` (or your preferred region)
   - **Branch:** `main` (or your deployment branch)
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm run start:prod`

3. **Set Environment Variables:**
   - `NODE_ENV` = `production`
   - `PORT` = `10000` (Render will set this automatically)
   - `JWT_SECRET` = Generate a secure random string (required for authentication)

4. **Advanced Settings:**
   - **Health Check Path:** `/api/health`
   - **Plan:** Free (for development/testing)

## Environment Variables

Required environment variables (see `env.example`):

```env
NODE_ENV=production
PORT=10000
JWT_SECRET=your_secure_jwt_secret_here_generate_a_random_string
```

The `render.yaml` file automatically configures these for you.

## Database Configuration

Your app uses SQLite with these configurations:
- **Development**: Local database file in `backend/db/`
- **Production**: Persistent disk at `/opt/render/project/src/backend/wattwheels.db`
- **Automatic Setup**: Database tables are created automatically on first run

## Static Assets

Your application now properly handles static assets:
- **Car Images**: All vehicle images in `frontend/public/assets/images/` are copied to `dist/assets/images/` during build
- **Production Serving**: Express serves static files from the `dist` directory
- **Build Process**: Webpack CopyPlugin ensures all assets are available in production

## Post-Deployment

1. **Test your deployment:**
   - Visit your app URL (provided by Render)
   - Check `/api/health` endpoint - should return:
     ```json
     {
       "status": "OK",
       "message": "WattWheels API is running",
       "timestamp": "2025-07-29T14:49:21.662Z"
     }
     ```
   - Test frontend functionality and image loading

2. **Monitor your app:**
   - Use Render's built-in logs and metrics
   - Set up notifications for downtime

3. **Custom Domain (Optional):**
   - Add your custom domain in Render dashboard
   - Configure DNS settings

## Troubleshooting

### Common Issues:

1. **Build fails:**
   - Check that all dependencies are in `package.json`
   - Ensure `npm run build` works locally
   - Verify `copy-webpack-plugin` is installed

2. **App won't start:**
   - Check logs in Render dashboard
   - Verify `JWT_SECRET` environment variable is set
   - Check server is listening on 0.0.0.0

3. **Database issues:**
   - SQLite database will be created automatically
   - Check persistent disk is mounted correctly
   - Verify database path in production

4. **Images not loading:**
   - Ensure `dist/assets/images/` folder contains images after build
   - Check static file serving configuration
   - Verify webpack copy plugin is working

5. **Authentication issues:**
   - Ensure `JWT_SECRET` is set in environment variables
   - Check token generation and validation

### Useful Commands:

```bash
# Test build locally
npm run build

# Test production start locally
NODE_ENV=production npm run start:prod

# Check if all dependencies are installed
npm install

# Test health endpoint
curl http://localhost:3000/api/health
```

## Performance Optimization

Your images are quite large (1-2MB each). For better performance in production, consider:
1. **Image Optimization**: Compress images to reduce load times
2. **Lazy Loading**: Implement lazy loading for images
3. **CDN**: Use a CDN for static assets

## Updating Your App

1. Push changes to your GitHub repository
2. Render will automatically redeploy (if auto-deploy is enabled)
3. Or manually trigger a deploy from the Render dashboard

## Cost

- **Free Tier:** Suitable for development and small projects
- **Paid Plans:** Available for production apps with more resources

---

**Your WattWheels app is now production-ready and optimized for Render deployment!** 🚀

For more information, visit the [Render Documentation](https://render.com/docs). 