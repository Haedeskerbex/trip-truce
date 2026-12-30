# Trip Truce (working title)
A small group trip planning app: share a shortlist; friends send private, no-account ballots; see which plan includes the most people. Each option is a destination, date, cost estimate per person, and organizer-proposed itinerary.

## Local development
```sh
npm install
npm run dev
npm test
npm run build
```
Without an Amplify backend, the development server uses temporary in-memory test data. It is not durable or accessible from the internet and resets when the server restarts. A cloud deployment requires the Amplify Gen 3 backend configured in amplify.jsonc. No client receives private ballots; the server checks an unguessable trip URL and returns only aggregate counts. A random per-browser voting token allows editing. Links are bearer access, so don't enter or share sensitive information. No genuine booking data or prices are fetched, and all costs are group-provided estimates.

## Ranking
A cost above someone's maximum or a 'can't go' response is a hard conflict. Rank by eligible respondents, then definite yes votes, then lower cost. Responses are not displayed individually. Group results show how many could attend and whether any respondents are excluded. No result is shown before voting. Up to 100 responses per trip, 2–6 options; expired trips are inaccessible after 30 days. No identity verification; one ballot per browser token, not proof of one person.

## Amplify
AWS CLI v2, Agent Toolkit `aws-amplify` skill v3, Amplify Gen 3 with managed PostgreSQL and Next.js. Sign in and verify credentials, then deploy a preview using the AWS Amplify skill. Never commit local secret files. Production deployment requires approval.

### Validation
Five automated tests cover the hard budget limit, tie-breaks, no-vote state and input validation. Local HTTP smoke tests create a synthetic trip, submit two ballots, update one without increasing the count, and verify that the response exposes no per-ballot choices or token hashes. Real-world user validation and an AWS-hosted database test remain pending.
