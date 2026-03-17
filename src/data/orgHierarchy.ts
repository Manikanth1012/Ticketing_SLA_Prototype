import type { OrgNode } from '@/types';

export const orgHierarchy: OrgNode[] = [
  {
    id: 'node-director',
    name: 'Sarah Mitchell',
    role: 'VP of Engineering',
    email: 'sarah.mitchell@company.com',
    phone: '+1-555-0100',
    level: 4,
    department: 'Engineering',
    children: [
      {
        id: 'node-mgr-1',
        name: 'James Thornton',
        role: 'Engineering Manager',
        email: 'james.thornton@company.com',
        phone: '+1-555-0101',
        level: 3,
        department: 'Platform Engineering',
        children: [
          {
            id: 'node-l2-1',
            name: 'Priya Nair',
            role: 'Senior Support Engineer',
            email: 'priya.nair@company.com',
            phone: '+1-555-0102',
            level: 2,
            department: 'Platform Engineering',
            children: [
              {
                id: 'node-l1-1',
                name: 'Alex Rivera',
                role: 'L1 Support Engineer',
                email: 'alex.rivera@company.com',
                level: 1,
                department: 'Platform Engineering',
                children: [],
              },
              {
                id: 'node-l1-2',
                name: 'Maya Chen',
                role: 'L1 Support Engineer',
                email: 'maya.chen@company.com',
                level: 1,
                department: 'Platform Engineering',
                children: [],
              },
            ],
          },
          {
            id: 'node-l2-2',
            name: 'Carlos Mendez',
            role: 'Senior Support Engineer',
            email: 'carlos.mendez@company.com',
            phone: '+1-555-0103',
            level: 2,
            department: 'Platform Engineering',
            children: [
              {
                id: 'node-l1-3',
                name: 'Jordan Kim',
                role: 'L1 Support Engineer',
                email: 'jordan.kim@company.com',
                level: 1,
                department: 'Platform Engineering',
                children: [],
              },
            ],
          },
        ],
      },
      {
        id: 'node-mgr-2',
        name: 'Rachel Park',
        role: 'Customer Success Manager',
        email: 'rachel.park@company.com',
        phone: '+1-555-0104',
        level: 3,
        department: 'Customer Success',
        children: [
          {
            id: 'node-l2-3',
            name: 'Omar Farooq',
            role: 'Senior CS Engineer',
            email: 'omar.farooq@company.com',
            level: 2,
            department: 'Customer Success',
            children: [
              {
                id: 'node-l1-4',
                name: 'Lisa Wang',
                role: 'CS Engineer',
                email: 'lisa.wang@company.com',
                level: 1,
                department: 'Customer Success',
                children: [],
              },
              {
                id: 'node-l1-5',
                name: 'Tom Bradley',
                role: 'CS Engineer',
                email: 'tom.bradley@company.com',
                level: 1,
                department: 'Customer Success',
                children: [],
              },
            ],
          },
        ],
      },
    ],
  },
];

// Flat list for easy lookup
export function flattenOrg(nodes: OrgNode[]): OrgNode[] {
  const result: OrgNode[] = [];
  function traverse(n: OrgNode) {
    result.push(n);
    n.children.forEach(traverse);
  }
  nodes.forEach(traverse);
  return result;
}
