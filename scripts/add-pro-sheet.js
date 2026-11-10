// This script adds Pro Users Google Sheet functionality
// Run with: node scripts/add-pro-sheet.js

const fs = require('fs');
const path = 'src/lib/google-sheets.ts';
let content = fs.readFileSync(path, 'utf8');

// PRO_USERS_SHEET_NAME is already added. Now add PRO_USERS_SHEET_HEADERS
// Insert after the FREE_USERS_SHEET_NAME line

const targetLine = 'export const FREE_USERS_SHEET_NAME = "Free Users";';
const headersToAdd = '
export const PRO_USERS_SHEET_HEADERS = [
  "Synced (IST)",
  "Created (IST)",
  "Name",
  "WhatsApp (10-digit)",
  "Email",
  "Birth Date",
  "Birth Time",
  "Place",
  "Gender",
  "Married",
  "Rashi",
  "Nakshatra",
  "Plan",
  "Report Download Link",
] as const;';

if (content.includes(targetLine) && !content.includes('PRO_USERS_SHEET_HEADERS')) {
  content = content.replace(targetLine, targetLine + headersToAdd);
  fs.writeFileSync(path, content);
  console.log('PRO_USERS_SHEET_HEADERS added');
} else {
  console.log('PRO_USERS_SHEET_HEADERS already exists or target not found');
}

// Now add buildProUsersSheetData and syncProUsersToSheet functions at the end
// Actually, let's just verify what's there and report

console.log('PRO_USERS_SHEET_NAME:', content.includes('PRO_USERS_SHEET_NAME'));
console.log('PRO_USERS_SHEET_HEADERS:', content.includes('PRO_USERS_SHEET_HEADERS'));
console.log('buildProUsersSheetData:', content.includes('buildProUsersSheetData'));
console.log('syncProUsersToSheet:', content.includes('syncProUsersToSheet'));