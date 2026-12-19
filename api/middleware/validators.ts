import { body, validationResult, ValidationChain } from "express-validator";
import { Request, Response, NextFunction } from "express";

export const handleValidationErrors = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorDetails = errors.array().map((err) => ({
      field: err.type === "field" ? err.path : "unknown",
      message: err.msg,
    }));
    const message = errorDetails.map((e) => e.message).join(". ") || "Validation failed";
    return res.status(400).json({
      error: message,
      details: errorDetails,
    });
  }
  next();
};

export const ALLOWED_EMAIL_DOMAINS = new Set([
  "gmail.com",
  "googlemail.com",
  "yahoo.com",
  "yahoo.co.in",
  "yahoo.co.uk",
  "ymail.com",
  "outlook.com",
  "hotmail.com",
  "live.com",
  "msn.com",
  "icloud.com",
  "me.com",
  "mac.com",
  "proton.me",
  "protonmail.com",
  "aol.com",
  "zoho.com",
  "gmx.com",
  "mail.com",
  "yandex.com",
  "rediffmail.com",
]);

export const signupValidators: ValidationChain[] = [
  body("email")
    .trim()
    .isEmail()
    .withMessage("Invalid email address")
    .custom((value: string) => {
      const domain = value.split("@")[1]?.toLowerCase();
      if (!domain || !ALLOWED_EMAIL_DOMAINS.has(domain)) {
        throw new Error(
          "Please use a valid email from a supported provider (Gmail, Yahoo, Outlook, iCloud, Proton, etc.)",
        );
      }
      return true;
    })
    .normalizeEmail(),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),
  body("name")
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage("Name must be between 1 and 100 characters"),
];

export const loginValidators: ValidationChain[] = [
  body("email")
    .trim()
    .isEmail()
    .normalizeEmail()
    .withMessage("Invalid email address"),
  body("password").isLength({ min: 1 }).withMessage("Password is required"),
];

export const userUpdateValidators: ValidationChain[] = [
  body("bio")
    .optional({ checkFalsy: true })
    .isLength({ max: 1000 })
    .withMessage("Bio must not exceed 1000 characters"),
  body("profile_photo")
    .optional({ checkFalsy: true })
    .isString()
    .withMessage("Profile photo must be a string"),
  body("location")
    .optional({ checkFalsy: true })
    .isLength({ max: 500 })
    .withMessage("Location must not exceed 500 characters"),
  body("preferences")
    .optional()
    .isObject()
    .withMessage("Preferences must be an object"),
  body("bookmarks")
    .optional()
    .isArray()
    .withMessage("Bookmarks must be an array"),
  body("activities")
    .optional()
    .isArray()
    .withMessage("Activities must be an array"),
];
