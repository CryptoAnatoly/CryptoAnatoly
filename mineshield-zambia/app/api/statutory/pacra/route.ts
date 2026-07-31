import { NextResponse } from 'next/server';

// Mock PACRA endpoint: returns company directors, shareholders, and citizen status
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const reg = searchParams.get('reg') || 'PACRA-UNKNOWN';

  // Simple deterministic mock based on registration suffix
  const id = reg.split('-').pop() ?? '000000';
  const isActive = !id.startsWith('0');

  const response = {
    registrationNumber: reg,
    companyName: `Mock Company ${id}`,
    pacraActive: isActive,
    directors: [
      { name: 'Director A', isZambian: true },
      { name: 'Director B', isZambian: false },
    ],
    shareholders: [
      { name: 'Founder', percent: 60, isZambian: true },
      { name: 'Investor', percent: 40, isZambian: false },
    ],
  };

  return NextResponse.json(response);
}
