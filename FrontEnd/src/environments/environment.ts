export const environment = {
  /**
   * Base path of the REST API (see API.md).
   * Relative on purpose: in development `proxy.conf.json` forwards it to the .NET backend,
   * in production the reverse proxy (nginx / IIS / YARP) does the same — no hard-coded hosts in the code base.
   */
  apiBaseUrl: '/api/v1',
};
