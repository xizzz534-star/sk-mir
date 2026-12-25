import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/api';

export async function GET(request: Request) {
  const auth = requireAdmin(request);
  if (auth.response) return auth.response;

  const leads = await prisma.lead.findMany({
    orderBy: { createdAt: 'desc' },
    take: 500,
    include: {
      unit: { select: { id: true, number: true, type: true, rooms: true, area: true, price: true } },
      building: { select: { id: true, name: true } },
      project: { select: { id: true, name: true, slug: true } },
    },
  });

  return NextResponse.json({ leads });
}
