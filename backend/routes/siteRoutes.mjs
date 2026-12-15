import { publicSite, draftSite, saveSite, publishSite, discardSite, uploadGallery } from '../controllers/siteController.mjs';

export const siteRoutes = {
  'GET /api/site': publicSite,
  'POST /api/admin/gallery/upload': uploadGallery,
  'GET /api/admin/draft': draftSite,
  'POST /api/admin/save': saveSite,
  'POST /api/admin/publish': publishSite,
  'POST /api/admin/discard': discardSite,
};
