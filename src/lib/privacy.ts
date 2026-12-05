export function maskSensitive(text:string):string {
 return text.replace(/\b(?:\d[ -]?){15}\d\b/g,'[CARD REDACTED]')
 .replace(/\b\d{4}[ -]?\d{4}[ -]?\d{4}\b/g,'[ID REDACTED]')
 .replace(/\b(OTP|one[ -]time (?:password|code)|PIN|password)(\s*(?:is|:|=)?\s*)[A-Za-z0-9!@#$%^&*_-]{4,32}\b/gi,'$1: [SECRET REDACTED]');
}
export const FAMILY_MESSAGE = 'I may be experiencing a digital arrest scam. Someone is pressuring or threatening me. Please call me and help me verify the situation. I will not transfer money or share sensitive information until we check independently.';
export const LIMITATIONS = 'Raksha AI identifies warning signs. It cannot verify identities or guarantee that a conversation is safe.';
