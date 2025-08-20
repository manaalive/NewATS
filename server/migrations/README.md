# Database Migrations Organization

This directory contains all database migration scripts organized by month and year for better maintainability and tracking.

## Folder Structure

```
server/migrations/
├── 2025-05/          # May 2025 migrations
├── 2025-06/          # June 2025 migrations
├── 2025-07/          # July 2025 migrations
├── 2025-08/          # August 2025 migrations
└── README.md         # This file
```

## Migration Files by Month

### 2025-05 (May 2025)
- `20250520_remove_categories_from_all_jobs.js` - Removed job categories functionality
- `20250520_update_job_schema.js` - Updated job schema structure

### 2025-06 (June 2025)
- `20250610_add_priority_to_jobs.js` - Added priority field to jobs
- `20250611_add_work_status_to_jobs.js` - Added work status to jobs
- `20250613_add_client_fields.js` - Added client-related fields
- `20250614_add_client_fields.js` - Additional client fields
- `20250614_create_leads_collection.js` - Created leads collection
- `20250621_update_applicant_schema.js` - Updated applicant schema
- `20250622_update_existing_applicants.js` - Updated existing applicant records
- `20250623_migrate_applicant_jobs.js` - Migrated applicant-job relationships

### 2025-07 (July 2025)
- `20250725_rename_job_fields.js` - Renamed job fields for consistency
- `20250726_add_applicant_fields.js` - Added new applicant fields
- `20250726_add_job_id_field.js` - Added job ID field
- `20250726_migrate_end_clients_to_references.js` - Migrated end client references
- `20250726_migrate_end_clients.js` - End client migration
- `20250728_add_end_client_to_jobs.js` - Added end client to jobs

### 2025-08 (August 2025)
- `20250809_add_unique_id_to_existing_applicants.js` - Added unique IDs to applicants
- `20250809_move_hourly_rate_to_salary_object.js` - Restructured salary data
- `20250809_remove_unused_job_fields.js` - Cleaned up unused job fields
- `20250809_seed_default_roles_with_permissions.js` - **RBAC System Setup**
- `20250809_update_applicant_ids_with_a_prefix.js` - Updated applicant ID format
- `20250809_update_existing_jobs_with_job_ids.js` - Updated job ID format
- `20250809_update_job_schema_for_new_ui.js` - Updated schema for new UI
- `20250810_cleanup_and_streamline_roles.js` - **RBAC System Cleanup**

## Key Migration Categories

### Schema Updates
- Job schema modifications (May-August 2025)
- Applicant schema updates (June-August 2025)
- Client and leads structure (June 2025)

### Data Migrations
- Applicant data restructuring (June-August 2025)
- Job data format updates (July-August 2025)
- End client relationship migrations (July 2025)

### RBAC Implementation
- **August 9, 2025**: Initial roles and permissions setup
- **August 10, 2025**: Role system cleanup and streamlining

## Running Migrations

To run migrations from a specific month:

```bash
# Run all migrations (in chronological order)
node server/run-migration.js

# Or run specific migration files
node server/run-migration.js server/migrations/2025-08/20250809_seed_default_roles_with_permissions.js
```

## Migration Naming Convention

All migration files follow the format: `YYYYMMDD_description_of_change.js`

- **YYYY**: Year (2025)
- **MM**: Month (01-12)
- **DD**: Day (01-31)
- **description**: Brief description using underscores

## Important Notes

1. **Chronological Order**: Migrations must be run in chronological order to maintain data integrity
2. **RBAC Migrations**: The August 2025 migrations include critical RBAC system setup
3. **Backup Recommended**: Always backup your database before running migrations
4. **Testing**: Test migrations on a development environment first

## Recent Changes

**August 10, 2025**: Organized all migration files into monthly folders for better maintainability and easier navigation.

## Future Migrations

New migration files should be placed in the appropriate monthly folder:
- Create new monthly folders as needed (e.g., `2025-09/`, `2025-10/`)
- Follow the established naming convention
- Update this README when adding new migrations
