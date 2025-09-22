import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as bcrypt from 'bcrypt';
import * as schema from '../../../shared/schema';
import { users, roles, permissions, rolePermissions, userRoles, settings } from '../../../shared/schema';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const db = drizzle(pool, { schema });

async function seedPublic() {
  console.log('🌱 Seeding public schema...');

  try {
    // Create basic permissions
    const permissionData = [
      { name: 'manage_tenants', description: 'Manage tenant operations' },
      { name: 'manage_roles', description: 'Manage roles and permissions' },
      { name: 'manage_users', description: 'Manage user accounts' },
      { name: 'view_settings', description: 'View system settings' },
      { name: 'edit_settings', description: 'Edit system settings' },
    ];

    const createdPermissions = await db
      .insert(permissions)
      .values(permissionData)
      .onConflictDoNothing()
      .returning();

    console.log(`✅ Created ${createdPermissions.length} permissions`);

    // Create roles
    const roleData = [
      { name: 'superadmin', scope: 'global' },
      { name: 'admin', scope: 'global' },
      { name: 'tenant-owner', scope: 'global' },
    ];

    const createdRoles = await db
      .insert(roles)
      .values(roleData)
      .onConflictDoNothing()
      .returning();

    console.log(`✅ Created ${createdRoles.length} roles`);

    // Create superadmin user if specified
    const superadminEmail = process.env.SUPERADMIN_EMAIL;
    const superadminPassword = process.env.SUPERADMIN_PASSWORD;

    if (superadminEmail && superadminPassword) {
      const hashedPassword = await bcrypt.hash(superadminPassword, 10);
      
      const [superadmin] = await db
        .insert(users)
        .values({
          email: superadminEmail,
          passwordHash: hashedPassword,
          name: 'Super Administrator',
          isActive: true,
        })
        .onConflictDoNothing()
        .returning();

      if (superadmin) {
        // Find superadmin role
        const [superadminRole] = await db
          .select()
          .from(roles)
          .where(schema.eq(roles.name, 'superadmin'))
          .limit(1);

        if (superadminRole) {
          await db
            .insert(userRoles)
            .values({
              userId: superadmin.id,
              roleId: superadminRole.id,
            })
            .onConflictDoNothing();

          console.log('✅ Created superadmin user and assigned role');
        }
      }
    }

    // Create system settings
    const systemSettings = [
      { key: 'app_name', value: 'MonoPoS' },
      { key: 'app_version', value: '1.0.0' },
      { key: 'maintenance_mode', value: 'false' },
    ];

    await db
      .insert(settings)
      .values(systemSettings)
      .onConflictDoNothing();

    console.log('✅ Created system settings');

  } catch (error) {
    console.error('❌ Seeding failed:', error);
    throw error;
  } finally {
    await pool.end();
  }
}

if (require.main === module) {
  seedPublic()
    .then(() => {
      console.log('🎉 Public schema seeding completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Seeding failed:', error);
      process.exit(1);
    });
}
