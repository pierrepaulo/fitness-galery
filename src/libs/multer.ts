import multer from "multer";

const allowedFiles = ["image/jpeg", "image/png"];

export const upload = multer({
  dest: "./tmp",
  fileFilter: (req, file, callback) => {
    if (!allowedFiles.includes(file.mimetype)) {
      return callback(
        new Error("Tipo de arquivo não suportado (use JPEG ou PNG)")
      );
    }
    callback(null, true);
  },
  limits: { fileSize: 1024 * 1024 },
});
