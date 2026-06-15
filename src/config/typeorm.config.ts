export const getBaseConfig = () => ({
  type: 'postgres' as const,
  host: process.env.DB_HOST,
  port: +(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  username: process.env.DB_USERNAME,
  synchronize: process.env.NODE_ENV === 'production' ? false : false,
});
