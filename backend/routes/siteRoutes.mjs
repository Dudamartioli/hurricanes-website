import { publicSite, draftSite, saveSite, publishSite, discardSite } from '../controllers/siteController.mjs';

export const siteRoutes = {
  'GET /api/site': publicSite,
  'GET /api/admin/draft': draftSite,
  'POST /api/admin/save': saveSite,
  'POST /api/admin/publish': publishSite,
  'POST /api/admin/discard': discardSite,
};
