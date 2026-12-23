// No test may ask GitHub, or anybody else, for anything.
globalThis.fetch = async (url) => {
  throw new Error(`A test tried to open ${String(url)}`);
};
