import { RequestHandler } from "express";
import * as GalleryService from "../services/gallery";

export const createGallery: RequestHandler = async (req, res) => {
  const { title } = req.body;

  if (title && title.length > 2) {
    const newGallery = await GalleryService.createGallery(title);
    res.status(201).json({ gallery: newGallery });
  } else {
    res.json({ error: "Galeria sem titulo" });
  }
};

export const getGalleries: RequestHandler = async (req, res) => {
  const galleries = await GalleryService.getGallery();
  res.json({ list: galleries });
};
