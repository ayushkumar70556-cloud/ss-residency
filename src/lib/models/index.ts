import mongoose, { Schema, model, models, type Model } from "mongoose";

/* ---------------- Admin ---------------- */
const AdminSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    name: { type: String, default: "Owner" },
  },
  { timestamps: true }
);

/* ---------------- Guest (website user) ---------------- */
const UserSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true, maxlength: 30 },
    passwordHash: { type: String, required: true },
  },
  { timestamps: true }
);

/* ---------------- Enquiry ---------------- */
export const ENQUIRY_STATUSES = ["new", "contacted", "confirmed", "cancelled", "closed"] as const;
const EnquirySchema = new Schema(
  {
    source: { type: String, enum: ["booking-widget", "contact-form", "room-page", "service", "admin-booking", "admin-service"], required: true },
    service: { type: String, default: "", index: true },
    serviceName: { type: String, default: "" },
    guestRecord: { type: Schema.Types.ObjectId, ref: "GuestRecord" },
    user: { type: Schema.Types.ObjectId, ref: "User", index: true },
    fullName: { type: String, trim: true, maxlength: 120 },
    email: { type: String, trim: true, lowercase: true, maxlength: 160 },
    phone: { type: String, trim: true, maxlength: 30 },
    checkIn: { type: Date },
    checkOut: { type: Date },
    adults: { type: Number, min: 0, max: 50 },
    children: { type: Number, min: 0, max: 50 },
    guests: { type: Number, min: 0, max: 100 },
    accommodation: { type: String, maxlength: 120 },
    message: { type: String, maxlength: 2000 },
    status: { type: String, enum: ENQUIRY_STATUSES, default: "new", index: true },
    notes: { type: String, maxlength: 2000, default: "" },
    amount: { type: Number, min: 0, max: 10000000, default: 0 }, // ₹ received (online payments add to it; owner can edit)
    paymentStatus: { type: String, enum: ["unpaid", "pending", "paid"], default: "unpaid", index: true },
    paidOnline: { type: Number, default: 0 },
    payOrderId: { type: String, default: "" },
    payId: { type: String, default: "" },
    paidAt: { type: Date },
  },
  { timestamps: true }
);

/* ---------------- Accommodation ---------------- */
const AccommodationSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    shortDescription: { type: String, default: "" },
    description: { type: String, default: "" },
    capacity: { type: String, default: "" },
    amenities: { type: [String], default: [] },
    price: { type: Number, default: null },
    images: { type: [{ src: String, alt: String }], default: [] },
    published: { type: Boolean, default: false },
    verified: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

/* ---------------- Gallery ---------------- */
const GallerySchema = new Schema(
  {
    src: { type: String, required: true },
    publicId: { type: String, default: "" },
    alt: { type: String, required: true, maxlength: 200 },
    category: { type: String, enum: ["exterior", "bedrooms", "interiors", "surroundings"], required: true },
    representative: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

/* ---------------- Review (genuine only) ---------------- */
const ReviewSchema = new Schema(
  {
    name: { type: String, required: true, maxlength: 80 },
    text: { type: String, required: true, maxlength: 1200 },
    rating: { type: Number, min: 1, max: 5, required: true },
    photo: { type: String, default: "" },
    source: { type: String, default: "" }, // e.g. "Google review, Mar 2026"
    published: { type: Boolean, default: false },
  },
  { timestamps: true }
);

/* ---------------- Settings (single document) ---------------- */
const SettingSchema = new Schema(
  {
    key: { type: String, default: "site", unique: true },
    phone: String,
    whatsapp: String,
    email: String,
    addressLine: String,
    mapEmbedUrl: String,
    social: { instagram: String, facebook: String, youtube: String },
    amenities: [{ key: String, label: String, description: String, icon: String, confirmed: Boolean }],
    offer: { enabled: Boolean, text: String, cta: String, link: String },
    payment: { enabled: Boolean, advancePercent: Number, upiId: String, upiName: String },
    heroVideo: String,
    images: { type: Schema.Types.Mixed, default: {} },
    billing: {
      businessName: String, address: String, phone: String, email: String, gstin: String, stateCode: String,
      invoicePrefix: String, quotePrefix: String, defaultTax: Number, sac: String,
      bankName: String, accountName: String, accountNumber: String, ifsc: String, upiId: String,
      terms: String, footer: String,
    },
    content: {
      heroTitle: String,
      heroSubtitle: String,
      aboutTitle: String,
      aboutText: String,
    },
  },
  { timestamps: true }
);

/* ---------------- Guest register (PRIVATE — ID proofs; only ever served to the logged-in owner) ---------------- */
const IdPhotoSchema = new Schema({ data: { type: Buffer, required: true }, type: { type: String, required: true }, size: Number }, { timestamps: true });
const GuestRecordSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", index: true },
    enquiry: { type: Schema.Types.ObjectId, ref: "Enquiry", index: true },
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    phone: { type: String, trim: true, maxlength: 30, default: "" },
    email: { type: String, trim: true, lowercase: true, maxlength: 160, default: "" },
    address: { type: String, trim: true, maxlength: 400, default: "" },
    city: { type: String, trim: true, maxlength: 80, default: "" },
    state: { type: String, trim: true, maxlength: 80, default: "" },
    pincode: { type: String, trim: true, maxlength: 12, default: "" },
    nationality: { type: String, trim: true, maxlength: 60, default: "Indian" },
    idType: { type: String, enum: ["aadhaar", "passport", "driving-licence", "voter-id", "other"], required: true },
    idNumber: { type: String, trim: true, maxlength: 40, default: "" }, // Aadhaar stored masked (XXXX XXXX 1234)
    idFront: { type: Schema.Types.ObjectId, ref: "IdPhoto" },
    idBack: { type: Schema.Types.ObjectId, ref: "IdPhoto" },
    checkIn: { type: Date },
    checkOut: { type: Date },
    room: { type: String, maxlength: 120, default: "" },
    adults: { type: Number, default: 0 },
    children: { type: Number, default: 0 },
    notes: { type: String, maxlength: 1000, default: "" },
    addedBy: { type: String, enum: ["guest", "owner"], default: "guest" },
  },
  { timestamps: true }
);
GuestRecordSchema.index({ fullName: "text", phone: "text", email: "text" });

/* ---------------- Billing: quotations & invoices ---------------- */
const LineSchema = new Schema({ description: { type: String, required: true, maxlength: 300 }, sac: { type: String, maxlength: 20, default: "" }, qty: { type: Number, default: 1, min: 0 }, unit: { type: String, maxlength: 20, default: "" }, rate: { type: Number, default: 0, min: 0 }, taxPercent: { type: Number, default: 0, min: 0, max: 40 } }, { _id: false });
const PaymentSchema = new Schema({ date: { type: Date, required: true }, amount: { type: Number, required: true, min: 0 }, method: { type: String, maxlength: 30, default: "Cash" }, ref: { type: String, maxlength: 80, default: "" }, note: { type: String, maxlength: 200, default: "" } }, { timestamps: true });
const BillingDocSchema = new Schema(
  {
    kind: { type: String, enum: ["quote", "invoice"], required: true, index: true },
    number: { type: String, required: true, unique: true },
    date: { type: Date, required: true, index: true },
    dueDate: { type: Date },
    status: { type: String, enum: ["draft", "sent", "accepted", "rejected", "converted", "unpaid", "partial", "paid", "cancelled"], default: "draft", index: true },
    customer: {
      name: { type: String, required: true, maxlength: 120 },
      phone: { type: String, maxlength: 30, default: "" },
      email: { type: String, maxlength: 160, default: "" },
      address: { type: String, maxlength: 400, default: "" },
      gstin: { type: String, maxlength: 20, default: "" },
    },
    customerKey: { type: String, index: true }, // phone digits or lower-case name — groups docs for statements
    items: { type: [LineSchema], default: [] },
    discount: { type: Number, default: 0, min: 0 },
    interState: { type: Boolean, default: false },
    subtotal: Number, taxTotal: Number, total: Number, paid: { type: Number, default: 0 }, balance: Number,
    payments: { type: [PaymentSchema], default: [] },
    notes: { type: String, maxlength: 1000, default: "" },
    terms: { type: String, maxlength: 2000, default: "" },
    enquiry: { type: Schema.Types.ObjectId, ref: "Enquiry" },
    fromQuote: { type: Schema.Types.ObjectId, ref: "BillingDoc" },
    toInvoice: { type: Schema.Types.ObjectId, ref: "BillingDoc" },
  },
  { timestamps: true }
);
const CounterSchema = new Schema({ key: { type: String, unique: true }, seq: { type: Number, default: 0 } });

/* ---------------- Holiday services & tour packages (editable from admin) ---------------- */
const ImgSchema = new Schema({ src: { type: String, required: true }, alt: { type: String, default: "" } }, { _id: false });
const ServiceItemSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    title: { type: String, required: true, maxlength: 80 },
    short: { type: String, maxlength: 200, default: "" },
    description: { type: String, maxlength: 1500, default: "" },
    includes: { type: [String], default: [] },
    icon: { type: String, default: "Sparkles" },
    image: { type: ImgSchema },
    dateLabel: { type: String, default: "Preferred date" },
    peopleLabel: { type: String, default: "People" },
    published: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);
const PackageItemSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    title: { type: String, required: true, maxlength: 80 },
    duration: { type: String, maxlength: 40, default: "" },
    region: { type: String, maxlength: 80, default: "" },
    image: { type: ImgSchema },
    baked: { type: Boolean, default: false },
    icon: { type: String, default: "Map" },
    tone: { type: String, default: "linear-gradient(160deg,#9fcf7a 0%,#4f8f3a 45%,#1d4a2a 100%)" },
    highlights: { type: [String], default: [] },
    price: { type: Number, min: 0 },
    priceNote: { type: String, maxlength: 40, default: "per person" },
    published: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

/* ---------------- Uploaded videos (stored in ~2.5 MB pieces so they fit Vercel's request/response limits) ---------------- */
const VideoFileSchema = new Schema({ name: String, type: { type: String, required: true }, size: { type: Number, required: true }, chunkSize: { type: Number, required: true }, chunks: { type: Number, required: true }, complete: { type: Boolean, default: false } }, { timestamps: true });
const VideoChunkSchema = new Schema({ file: { type: Schema.Types.ObjectId, ref: "VideoFile", index: true, required: true }, n: { type: Number, required: true }, data: { type: Buffer, required: true } });
VideoChunkSchema.index({ file: 1, n: 1 }, { unique: true });

/* ---------------- Media (image bytes stored in MongoDB — used on Vercel when Cloudinary isn't configured) ---------------- */
const MediaSchema = new Schema({ data: { type: Buffer, required: true }, type: { type: String, required: true }, size: Number }, { timestamps: true });

function m<T>(name: string, schema: Schema): Model<T> {
  return (models[name] as Model<T>) || model<T>(name, schema);
}

export const Admin = m<mongoose.InferSchemaType<typeof AdminSchema>>("Admin", AdminSchema);
export const User = m<mongoose.InferSchemaType<typeof UserSchema>>("User", UserSchema);
export const Enquiry = m<mongoose.InferSchemaType<typeof EnquirySchema>>("Enquiry", EnquirySchema);
export const AccommodationModel = m<mongoose.InferSchemaType<typeof AccommodationSchema>>("Accommodation", AccommodationSchema);
export const GalleryImage = m<mongoose.InferSchemaType<typeof GallerySchema>>("GalleryImage", GallerySchema);
export const ReviewModel = m<mongoose.InferSchemaType<typeof ReviewSchema>>("Review", ReviewSchema);
export const IdPhoto = m<mongoose.InferSchemaType<typeof IdPhotoSchema>>("IdPhoto", IdPhotoSchema);
export const GuestRecord = m<mongoose.InferSchemaType<typeof GuestRecordSchema>>("GuestRecord", GuestRecordSchema);
export const BillingDoc = m<mongoose.InferSchemaType<typeof BillingDocSchema>>("BillingDoc", BillingDocSchema);
export const Counter = m<mongoose.InferSchemaType<typeof CounterSchema>>("Counter", CounterSchema);
export const ServiceItem = m<mongoose.InferSchemaType<typeof ServiceItemSchema>>("ServiceItem", ServiceItemSchema);
export const PackageItem = m<mongoose.InferSchemaType<typeof PackageItemSchema>>("PackageItem", PackageItemSchema);
export const VideoFile = m<mongoose.InferSchemaType<typeof VideoFileSchema>>("VideoFile", VideoFileSchema);
export const VideoChunk = m<mongoose.InferSchemaType<typeof VideoChunkSchema>>("VideoChunk", VideoChunkSchema);
export const Media = m<mongoose.InferSchemaType<typeof MediaSchema>>("Media", MediaSchema);
export const Setting = m<mongoose.InferSchemaType<typeof SettingSchema>>("Setting", SettingSchema);
