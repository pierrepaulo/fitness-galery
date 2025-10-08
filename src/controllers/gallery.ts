import { RequestHandler } from "express";
import * as GalleryService from "../services/gallery";
import * as PhotoService from "../services/photo";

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
  const galleries = await GalleryService.getGalleries();
  res.json({ list: galleries });
};

export const getPhotosFromGallery: RequestHandler = async (req, res) => {
  const { id } = req.params;

  const gallery = await GalleryService.getGallery(parseInt(id));
  const photos = await PhotoService.getPhotos(parseInt(id));

  res.json({ gallery, photos });
};
