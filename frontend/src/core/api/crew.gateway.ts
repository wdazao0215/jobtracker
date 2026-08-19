import 'server-only';
import type { CrewMember } from '../domain/crew.types';
import { httpRequest } from './http-client';

export interface CrewGateway {
  search(organizationId: string): Promise<CrewMember[]>;
}

export const crewGateway: CrewGateway = {
  async search(organizationId) {
    const query = new URLSearchParams({ organizationId });

    return httpRequest<CrewMember[]>(`/api/crew?${query.toString()}`);
  },
};
