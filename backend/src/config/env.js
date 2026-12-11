import dotenv from 'dotenv';
dotenv.config();

const clientUrls = [
  ...new Set(
    `${process.env.CLIENT_URL || ''},${process.env.CLIENT_URLS || ''}`
      .split(',')
      .map((origin) => origin.trim().replace(/\/+$/, ''))
      .filter(Boolean)
  ),
];

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongodbUri: process.env.MONGODB_URI,
  useInMemoryDb: process.env.USE_IN_MEMORY_DB === 'true',
  jwtSecret: process.env.JWT_SECRET || 'cargoflow_dev_jwt_secret_key_2026',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrls,
  razorpayKeyId: process.env.RAZORPAY_KEY_ID || '',
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET || '',
  smtpHost: process.env.SMTP_HOST || '',
  smtpPort: Number(process.env.SMTP_PORT) || 587,
  smtpUser: process.env.SMTP_USER || '',
  smtpPass: process.env.SMTP_PASS || '',
  smtpFrom: process.env.SMTP_FROM || 'noreply@cargoflow.com',
  adminEmail: process.env.ADMIN_EMAIL || 'admin@cargoflow.com',
  adminPassword: process.env.ADMIN_PASSWORD || 'Admin@123456',
  adminName: process.env.ADMIN_NAME || 'CargoFlow Admin',
};

if (env.nodeEnv === 'production' && env.clientUrls.length === 0) {
  throw new Error('CLIENT_URL or CLIENT_URLS must include the deployed frontend origin in production.');
}

if (env.nodeEnv === 'production' && !env.mongodbUri) {
  throw new Error('MONGODB_URI must be set in production.');
}
