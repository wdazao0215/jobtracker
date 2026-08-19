import 'server-only';
import type { CrewGateway } from '../api/crew.gateway';
import type { CrewMember } from '../domain/crew.types';

export interface SearchCrewUseCase {
  execute(organizationId: string): Promise<CrewMember[]>;
}

export function createSearchCrewUseCase(gateway: CrewGateway): SearchCrewUseCase {
  return {
    execute: (organizationId) => gateway.search(organizationId),
  };
}
