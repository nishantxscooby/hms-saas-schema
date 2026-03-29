# Index Catalogue

| Collection | Index | Query optimized | Cardinality guidance | Write overhead |
|------------|-------|-----------------|----------------------|----------------|
| tenants | `{ slug: 1 }` unique partial `deletedAt: null` | Tenant resolution from hostname mapping tables | Low per cluster | Low |
| tenants | `{ subdomain: 1 }` unique partial | Subdomain routing | Low | Low |
| tenants | `{ customDomains.hostname: 1 }` | Custom domain lookup | Medium | Low |
| patients | `{ tenantId: 1, mrn: 1 }` unique partial | Registration and chart open | High per tenant | Medium |
| patients | `{ tenantId: 1, familyName: 1, givenName: 1 }` | Directory search | High | Medium |
| patients | `{ tenantId: 1, birthDate: 1 }` | Demographic matching | Medium | Medium |
| encounters | `{ tenantId: 1, patientId: 1, startedAt: -1 }` | Patient timeline | High | Medium |
| encounters | `{ tenantId: 1, encounterType: 1, startedAt: -1 }` | Ward and ED dashboards | High | Medium |
| appointments | `{ tenantId: 1, doctorId: 1, startAt: 1 }` | Clinician day view | Very high | Medium |
| appointments | `{ tenantId: 1, patientId: 1, startAt: -1 }` | Patient portal history | High | Medium |
| clinical_notes | `{ tenantId: 1, patientId: 1, createdAt: -1 }` | Chart review | Very high | Medium |
| clinical_notes | `{ tenantId: 1, encounterId: 1 }` | Encounter workspace | High | Medium |
| lab_orders | `{ tenantId: 1, status: 1, createdAt: -1 }` | Lab work queues | High | Medium |
| lab_orders | `{ tenantId: 1, patientId: 1, createdAt: -1 }` | Result review | High | Medium |
| phi_audit_log | `{ tenantId: 1, occurredAt: -1 }` | Compliance exports | Extremely high | Append-only amortized |
| phi_audit_log | `{ tenantId: 1, resourceType: 1, resourceId: 1, occurredAt: -1 }` | Resource forensics | High | Medium |
| outbox_events | `{ tenantId: 1, processedAt: 1, createdAt: 1 }` | Reliable dispatch | High | Medium |
| outbox_events | `idempotencyKey` unique | Exactly-once publishing | High | Low |
| vital_readings | `{ tenantId: 1, patientId: 1, observedAt: -1 }` | Vitals strip | Very high | High on ingest |
| vital_readings | `{ tenantId: 1, deviceId: 1, observedAt: -1 }` sparse | Device telemetry | Medium | Medium |
| pages | `{ siteId: 1, slug: 1, locale: 1, version: -1 }` | Published page resolution | High per site | Medium |
| ledger_lines | `tenant_mongo_id, posted_at DESC` (Postgres) | Revenue reporting | Very high | Medium |

## Ten critical query paths

1. Open patient chart by `tenantId` and `mrn`.
2. Search patients by `tenantId`, name, and date of birth.
3. Load doctor schedule by `tenantId`, `doctorId`, and time range on `appointments.startAt`.
4. List encounters for a patient ordered by `startedAt`.
5. Stream clinical notes for a patient by `createdAt`.
6. Lab technician worklist by `tenantId`, `status`, and `createdAt`.
7. Specialist referral gate query by `tenantId`, `patientId`, `toSpecialistId`, and `status`.
8. Audit investigation by `tenantId` and `occurredAt` range.
9. Imaging lookup by `tenantId` and `dicom.studyInstanceUid`.
10. Financial trial balance slices by `tenant_mongo_id` and `posted_at` on `ledger_lines`.
