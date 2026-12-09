import { exportFamilyData } from '../../../../server/index.ts'
import { currentAdult } from '../../../../web/auth.ts'
import { localDay } from '../../../../web/today.ts'

/** The family's data as a JSON file: profiles, games and consents (GDPR access and portability). */
export async function GET(): Promise<Response> {
  const adult = await currentAdult()
  if (adult === null) return new Response(null, { status: 401 })
  const data = await exportFamilyData(adult.backend)
  if (!data.ok) return new Response(null, { status: 401 })
  return new Response(JSON.stringify(data.value, null, 2), {
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'content-disposition': `attachment; filename="teclea-familia-${localDay(new Date())}.json"`,
      'cache-control': 'no-store',
    },
  })
}
