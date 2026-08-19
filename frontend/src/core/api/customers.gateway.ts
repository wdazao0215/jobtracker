import 'server-only';
import type { Customer } from '../domain/customer.types';
import { httpRequest } from './http-client';

export interface CustomersGateway {
  search(organizationId: string): Promise<Customer[]>;
}

export const customersGateway: CustomersGateway = {
  async search(organizationId) {
    const query = new URLSearchParams({ organizationId });

    return httpRequest<Customer[]>(`/api/customers?${query.toString()}`);
  },
};
