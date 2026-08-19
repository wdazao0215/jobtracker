import 'server-only';
import type { CustomersGateway } from '../api/customers.gateway';
import type { Customer } from '../domain/customer.types';

export interface SearchCustomersUseCase {
  execute(organizationId: string): Promise<Customer[]>;
}

export function createSearchCustomersUseCase(
  gateway: CustomersGateway,
): SearchCustomersUseCase {
  return {
    execute: (organizationId) => gateway.search(organizationId),
  };
}
