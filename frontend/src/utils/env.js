const ENV = {
  VITE_BASE_URL:
    import.meta.env.VITE_BASE_URL   || "http://localhost:4000",
  VITE_APP_ORIGIN:
    import.meta.env.VITE_APP_ORIGIN  || "http://localhost:5173",
};

export default ENV;
