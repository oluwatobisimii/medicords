export default () => ({
  database: {
    url: process.env.DATABASE_URL || 'file:./dev.db',
  },
});
