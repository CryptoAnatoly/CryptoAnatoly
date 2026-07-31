import { NextResponse } from 'next/server';

// Mock ZRA endpoint: returns TPIN validity and tax clearance expiry
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const tpin = searchParams.get('tpin') || 'TPIN000000';

  const id = tpin.replace(/[^0-9]/g, '').slice(-6) || '000000';
  // Make TPINs ending with '000' invalid/expired
  const isValid = !id.endsWith('000');

  const expiry = isValid ? new Date(Date.now() + 1000 * 60 * 60 * 24 * 365).toISOString() : new Date('2000-01-01').toISOString();

  const response = {
    tpin,
    valid: isValid,
    taxClearanceExpiry: expiry,
  };

  return NextResponse.json(response);
}
