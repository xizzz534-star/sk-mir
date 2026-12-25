import { cacheLife, cacheTag } from 'next/cache';
import { Prisma } from '@prisma/client';
import { prisma } from './prisma';
import type { Advantage, BuildingDTO, DocumentCategory, DocumentDTO, FaqDTO, ProjectDTO, ProgressUpdateDTO, UnitDTO, UnitStatus, UnitType } from './types';

type ProjectWithRelations = Prisma.ProjectGetPayload<{
  include: {
    buildings: {
      include: {
        units: true;
        progressUpdates: true;
        documents: true;
      };
    };
    faqs: true;
  };
}>;

function parseJson<T>(value: string, fallback: T): T {
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

function mapProject(project: ProjectWithRelations): ProjectDTO {
  const buildings: BuildingDTO[] = [...project.buildings]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((building) => ({
      id: building.id,
      projectId: building.projectId,
      name: building.name,
      slug: building.slug,
      floors: building.floors,
      completionDate: building.completionDate,
      description: building.description,
      progress: building.progress,
      sortOrder: building.sortOrder,
      units: [...building.units]
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map<UnitDTO>((unit) => ({
          id: unit.id,
          buildingId: unit.buildingId,
          number: unit.number,
          type: unit.type as UnitType,
          rooms: unit.rooms,
          floor: unit.floor,
          area: unit.area,
          livingArea: unit.livingArea,
          kitchenArea: unit.kitchenArea,
          price: unit.price,
          pricePerMeter: unit.pricePerMeter,
          status: unit.status as UnitStatus,
          layoutImage: unit.layoutImage,
          description: unit.description,
          features: parseJson<string[]>(unit.features, []),
          ceilingHeight: unit.ceilingHeight,
          balcony: unit.balcony,
          bathroom: unit.bathroom,
          windowView: unit.windowView,
          sortOrder: unit.sortOrder,
        })),
      progressUpdates: [...building.progressUpdates]
        .filter((u) => u.isPublished)
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map<ProgressUpdateDTO>((u) => ({
          id: u.id,
          buildingId: u.buildingId,
          month: u.month,
          title: u.title,
          description: u.description,
          imageUrl: u.imageUrl,
          isPublished: u.isPublished,
          sortOrder: u.sortOrder,
        })),
      documents: [...building.documents]
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map<DocumentDTO>((d) => ({
          id: d.id,
          buildingId: d.buildingId,
          title: d.title,
          category: d.category as DocumentCategory,
          fileUrl: d.fileUrl,
          fileName: d.fileName,
          fileSize: d.fileSize,
          sortOrder: d.sortOrder,
        })),
    }));

  return {
    id: project.id,
    slug: project.slug,
    name: project.name,
    shortName: project.shortName,
    tagline: project.tagline,
    description: project.description,
    address: project.address,
    city: project.city,
    latitude: project.latitude,
    longitude: project.longitude,
    mapZoom: project.mapZoom,
    heroTitle: project.heroTitle,
    heroSubtitle: project.heroSubtitle,
    heroImage: project.heroImage,
    usp: parseJson<string[]>(project.usp, []),
    advantages: parseJson<Advantage[]>(project.advantages, []),
    phone: project.phone,
    phoneSales: project.phoneSales,
    email: project.email,
    telegram: project.telegram,
    whatsapp: project.whatsapp,
    metrikaId: project.metrikaId,
    ogImage: project.ogImage,
    isPublished: project.isPublished,
    isFeatured: project.isFeatured,
    sortOrder: project.sortOrder,
    buildings,
    faqs: [...project.faqs]
      .filter((item) => item.isPublished)
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map<FaqDTO>((item) => ({
        id: item.id,
        question: item.question,
        answer: item.answer,
        category: item.category,
        sortOrder: item.sortOrder,
        isPublished: item.isPublished,
      })),
  };
}

const projectInclude = {
  buildings: {
    include: {
      units: true,
      progressUpdates: true,
      documents: true,
    },
  },
  faqs: {
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
  },
} satisfies Prisma.ProjectInclude;

export async function getFeaturedProject(): Promise<ProjectDTO | null> {
  'use cache';
  cacheLife('minutes');
  cacheTag('projects');

  const project = await prisma.project.findFirst({
    where: { isPublished: true },
    orderBy: [{ isFeatured: 'desc' }, { sortOrder: 'asc' }, { createdAt: 'asc' }],
    include: projectInclude,
  });

  return project ? mapProject(project) : null;
}

export async function getProjectBySlug(slug: string): Promise<ProjectDTO | null> {
  'use cache';
  cacheLife('minutes');
  cacheTag('projects');

  const project = await prisma.project.findFirst({
    where: { slug, isPublished: true },
    include: projectInclude,
  });

  return project ? mapProject(project) : null;
}

export interface ProjectCard {
  id: string;
  slug: string;
  name: string;
  shortName: string | null;
  tagline: string;
  address: string;
  city: string;
  heroImage: string;
  isFeatured: boolean;
  unitsTotal: number;
  unitsAvailable: number;
  completionDate: string;
}

export async function getProjectCards(): Promise<ProjectCard[]> {
  'use cache';
  cacheLife('minutes');
  cacheTag('projects');

  const projects = await prisma.project.findMany({
    where: { isPublished: true },
    orderBy: [{ isFeatured: 'desc' }, { sortOrder: 'asc' }, { createdAt: 'asc' }],
    include: projectInclude,
  });

  return projects.map((project) => {
    const units = project.buildings.flatMap((b) => b.units);
    return {
      id: project.id,
      slug: project.slug,
      name: project.name,
      shortName: project.shortName,
      tagline: project.tagline,
      address: project.address,
      city: project.city,
      heroImage: project.heroImage,
      isFeatured: project.isFeatured,
      unitsTotal: units.length,
      unitsAvailable: units.filter((u) => u.status === 'AVAILABLE').length,
      completionDate: project.buildings[0]?.completionDate || '',
    };
  });
}

export async function getCurrentYear(): Promise<number> {
  'use cache';
  cacheLife('days');
  return new Date().getFullYear();
}
