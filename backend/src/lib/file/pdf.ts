const HEADER = Buffer.from("%PDF-");
const TRAILER = Buffer.from("startxref");

// Checks the content, because the name and MIME type come from the client
const isPdf = (file: Buffer) => {
  return file.subarray(0, HEADER.length).equals(HEADER) && file.includes(TRAILER);
};

export { isPdf };
