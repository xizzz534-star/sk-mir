import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/api';
import { getNotificationChannels } from '@/lib/notify';

export async function GET(request: Request) {
  const auth = requireAdmin(request);
  if (auth.response) return auth.response;

  const [projectsCount, buildingsCount, units, leads, recentLeads] = await Promise.all([
    prisma.project.count(),
    prisma.building.count(),
    prisma.unit.findMany({ select: { type: true, status: true, price: true, area: true } }),
    prisma.lead.findMany({ select: { status: true } }),
    prisma.lead.findMany({
      orderBy: { createdAt: 'desc' },
      take: 6,
      include: {
        unit: { select: { id: true, number: true, type: true, rooms: true, area: true, price: true } },
        building: { select: { id: true, name: true } },
        project: { select: { id: true, name: true, slug: true } },
      },
    }),
  ]);

  const availableUnits = units.filter((u) => u.status === 'AVAILABLE');
  const totalValue = availableUnits.reduce((sum, u) => sum + u.price, 0);
  const rawChannels = getNotificationChannels();
  const channels = {
    email: rawChannels.emailConfigured,
    telegram: rawChannels.telegramConfigured,
    n8n: rawChannels.n8nConfigured,
    emailMode: rawChannels.emailMode,
    emailLabel: rawChannels.emailConfiguredLabel,
    telegramLabel: rawChannels.telegramConfiguredLabel,
    n8nLabel: rawChannels.n8nConfiguredLabel,
  };

  return NextResponse.json({
    counts: {
      projects: projectsCount,
      buildings: buildingsCount,
      units: units.length,
      available: availableUnits.length,
      reserved: units.filter((u) => u.status === 'RESERVED').length,
      sold: units.filter((u) => u.status === 'SOLD').length,
      apartments: units.filter((u) => u.type === 'APARTMENT').length,
      office: units.filter((u) => u.type === 'OFFICE').length,
      storage: units.filter((u) => u.type === 'STORAGE').length,
      leadsNew: leads.filter((l) => l.status === 'NEW').length,
      leadsTotal: leads.length,
      availableValue: totalValue,
    },
    channels,
    recentLeads,
  });
}
