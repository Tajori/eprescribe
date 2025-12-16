import { MongoClient } from 'mongodb'

async function main() {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/eprescribe'
  const client = new MongoClient(uri)
  await client.connect()
  const db = client.db()

  const tenants = db.collection('tenants')
  const existing = await tenants.findOne({ id: 'tenant-default' })
  if (!existing) {
    console.log('Creating tenant-default')
    await tenants.insertOne({ id: 'tenant-default', name: 'Default Tenant', type: 'private', createdAt: new Date().toISOString() })
  } else {
    console.log('tenant-default already exists')
  }

  const collectionsToUpdate = ['users', 'facilities', 'prescriptions', 'activityLogs']
  for (const name of collectionsToUpdate) {
    const col = db.collection(name)
    const res = await col.updateMany({ tenant_id: { $exists: false } }, { $set: { tenant_id: 'tenant-default' } })
    console.log(`Updated ${res.modifiedCount} documents in ${name}`)
  }

  await client.close()
  console.log('Migration complete')
}

main().catch(err => {
  console.error(err)
  process.exit(1)
})
