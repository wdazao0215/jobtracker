SELECT
    j.id,
    j.title,
    j.description,
    j.status,
    j.scheduled_date,
    j.assignee_id,
    j.customer_id,
    j.street,
    j.city,
    j.state,
    j.zip_code,
    j.latitude,
    j.longitude,
    j.created_at,
    photos.photo_count
FROM jobs.jobs AS j
LEFT JOIN LATERAL (
    SELECT count(*)::int AS photo_count
    FROM jobs.job_photos AS ph
    WHERE ph.job_id = j.id
) AS photos ON TRUE
WHERE
    j.organization_id = $1
    AND ($2::text IS NULL OR j.search_vector @@ websearch_to_tsquery('english', $2))
    AND ($3::text[] IS NULL OR j.status = ANY ($3))
    AND ($4::timestamptz IS NULL OR j.scheduled_date >= $4)
    AND ($5::timestamptz IS NULL OR j.scheduled_date <= $5)
    AND ($6::timestamptz IS NULL OR (j.created_at, j.id) < ($6, $7))
ORDER BY j.created_at DESC, j.id DESC
LIMIT $8;
