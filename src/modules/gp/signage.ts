/** Words that may stand beside the track. Anything else is refused, so no garbled or real-brand text can slip in. */
export const ALLOWED: readonly string[] = ['RWANDA', 'AFRICA GP', 'AFRICA GRAND PRIX', 'EXPLORE KIGALI', 'DISKOVER US', 'INKUBA TYRES', 'THOUSAND HILLS', 'WELCOME TO RWANDA', '150', '100', '50'];
export const rejected: string[] = [];
export function sign(text: string): string { if (ALLOWED.includes(text)) return text; rejected.push(text); return 'RWANDA'; }
