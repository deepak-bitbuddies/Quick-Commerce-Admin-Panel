import { connectDatabase, disconnectDatabase } from "../core/database/db.js"
import { VariantModel } from "../api/v1/admin/products/model.js"

async function main() {
  await connectDatabase()
  
  const id = "6a618c718ea73e52d0b3bd6d"
  const variant = await VariantModel.findById(id).lean().exec()
  
  console.log("----------------------------------------")
  console.log("VARIANT DATA IN DB AFTER RESTART:")
  console.log(JSON.stringify(variant, null, 2))
  console.log("----------------------------------------")

  await disconnectDatabase()
}

main().catch(console.error)
