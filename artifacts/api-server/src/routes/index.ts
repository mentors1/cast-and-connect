import { Router, type IRouter } from "express";
import healthRouter from "./health";
import contentRouter from "./content";
import packagesRouter from "./packages";
import adminRouter from "./admin";
import uploadRouter from "./upload";
import bookingsRouter from "./bookings";
import bookingSettingsRouter from "./booking-settings";
import spotsRouter from "./spots";

const router: IRouter = Router();

router.use(healthRouter);
router.use(contentRouter);
router.use(packagesRouter);
router.use(adminRouter);
router.use(uploadRouter);
router.use(bookingsRouter);
router.use(bookingSettingsRouter);
router.use(spotsRouter);

export default router;
