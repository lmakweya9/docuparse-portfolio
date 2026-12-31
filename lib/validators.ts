export const MAX_FILE_SIZE_MB = 50;
export const ALLOWED_TYPES = ['application/pdf'];

export function validateFile(file: File): { valid: boolean; error?: string } {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return { valid: false, error: 'Only PDF files are supported for tender extraction.' };
  }
  
  const sizeMb = file.size / (1024 * 1024);
  if (sizeMb > MAX_FILE_SIZE_MB) {
    return { 
      valid: false, 
      error: `File too large (${sizeMb.toFixed(1)}MB). Max allowed is ${MAX_FILE_SIZE_MB}MB.` 
    };
  }
  
  return { valid: true };
}