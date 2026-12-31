// Funding questions and answers. Each becomes a static page at /<category>/<slug>/.
//   summary : meta description and lead paragraph
//   body    : strings are paragraphs, { h } is a subheading, { list } a bulleted list
//   topic   : which live records to show under the answer, and the context for "Why You Might Match"
export const CATEGORIES = Object.freeze({
  'eligibility-and-requirements': {
    title: 'Grant Eligibility and Requirements',
    blurb: 'Who can apply, what paperwork funders expect, and what to do without 501(c)(3) status.'
  },
  'grant-writing-and-applications': {
    title: 'Grant Writing and Applications',
    blurb: 'Letters of inquiry, budgets, overhead and what to do after a rejection.'
  },
  'grants-by-cause': {
    title: 'Grants by Cause',
    blurb: 'Where to look for funding in specific cause areas.'
  },
  'regional-and-state-grants': {
    title: 'Regional and State Grants',
    blurb: 'Finding funding in California, other states, rural areas and small towns.'
  },
  'eligibility-and-applicant-types': {
    title: 'Eligibility and Applicant Types',
    blurb: 'Grant options for businesses, schools, universities, tribes, youth and faith-based groups.'
  },
  'grant-writing-and-strategy': {
    title: 'Grant Writing and Strategy',
    blurb: 'Choosing funders, preparing finances and understanding grant terms.'
  },
  'international-and-regional-funding': {
    title: 'International and Regional Funding',
    blurb: 'Funding outside the U.S., in your own state or city, and in tribal communities.'
  }
})

export const QUESTIONS = Object.freeze([
  // ─── Eligibility and requirements ────────────────────────────────────────
  {
    category: 'eligibility-and-requirements',
    slug: 'individual-or-startup-without-501c3',
    question: 'Can an individual or startup apply for foundation grants without 501(c)(3) status?',
    summary: 'Sometimes, but usually not directly. Most foundation grants go to 501(c)(3) organizations, so individuals and startups often need a fiscal sponsor or a program that names them as eligible.',
    fiscalSponsorNote: true,
    body: [
      'Most U.S. foundations give mainly to public charities, because grants to anyone else carry extra legal duties. A private foundation can grant to a for-profit company if it takes on "expenditure responsibility" for how the money is used, and can make study, travel or similar grants to individuals only under procedures the IRS has approved in advance. Many foundations choose not to do either.',
      { h: 'Your realistic routes' },
      { list: [
        'Fiscal sponsorship: a 501(c)(3) receives the grant for your project and is responsible for it.',
        'Programs that name your applicant type: some government and research programs accept for-profit organizations or faculty researchers.',
        'Partnering: an eligible nonprofit, school or university leads the application and you take part in the project.',
        'Forming your own nonprofit: worth it only if the mission will outlast one grant.'
      ] },
      'Always read the eligibility section of the grant guidelines. Some funders refuse fiscally sponsored applications outright.'
    ],
    topic: { who: 'startup' },
    related: ['what-is-a-fiscal-sponsor', 'can-a-new-nonprofit-get-grants', 'unsolicited-proposals', 'for-profit-and-social-enterprise-grants']
  },
  {
    category: 'eligibility-and-requirements',
    slug: 'what-is-a-fiscal-sponsor',
    question: 'What is a fiscal sponsor and how do I find one?',
    summary: 'A fiscal sponsor is a 501(c)(3) that accepts grants and donations for your project and takes legal and financial responsibility for them, usually for a fee.',
    fiscalSponsorNote: true,
    body: [
      'With fiscal sponsorship, the funder awards the money to the sponsor, and the sponsor passes it to your project under a written agreement. The sponsor typically handles bookkeeping and compliance. Fees vary, commonly around 5–15% of funds raised.',
      { h: 'How to find one' },
      { list: [
        'Search the Fiscal Sponsor Directory (fiscalsponsordirectory.org) by cause and location.',
        'Look at members of the National Network of Fiscal Sponsors.',
        'Ask your local community foundation or arts council which sponsors they know.',
        'Ask projects like yours who sponsors them.'
      ] },
      { h: 'Before you sign, ask' },
      { list: [
        'What is the fee, and what does it cover?',
        'Who owns the work, data and equipment, and how can the project leave?',
        'How quickly are expenses paid?',
        'Has the sponsor managed government or foundation grants before?'
      ] },
      'Check each funder first: some will not accept applications made through a fiscal sponsor.'
    ],
    topic: { who: 'fiscal-sponsor' },
    related: ['individual-or-startup-without-501c3', 'documents-needed-to-apply', 'grant-budget', 'churches-and-faith-based-grants']
  },
  {
    category: 'eligibility-and-requirements',
    slug: 'documents-needed-to-apply',
    question: 'What documents do nonprofits need before applying for a grant?',
    summary: 'Have your IRS determination letter, EIN, board list, budgets, recent financial statements and Form 990 ready before you start an application.',
    body: [
      'Funders ask for much the same core packet. Keeping it current saves days on every application.',
      { list: [
        'IRS 501(c)(3) determination letter and your EIN',
        'List of board members and their affiliations',
        'This year\'s organization budget and a project budget',
        'Most recent financial statements or audit, and Form 990',
        'A one-page description of your mission, programs and results',
        'Letters from partners, if the project depends on them'
      ] },
      'Each program adds its own requirements, such as a community match or a specific budget form, so read the guidelines before assembling your submission.'
    ],
    topic: { who: 'nonprofit' },
    related: ['federal-grant-registration', 'grant-budget', 'letter-of-inquiry', 'first-time-applicant-financials']
  },
  {
    category: 'eligibility-and-requirements',
    slug: 'federal-grant-registration',
    question: 'What registrations do you need before applying for a U.S. federal grant?',
    summary: 'You need a SAM.gov registration with a Unique Entity ID and a Grants.gov account. Start weeks before the deadline.',
    body: [
      { list: [
        'Register your organization at SAM.gov, which is free and issues your Unique Entity ID (UEI).',
        'Create a Login.gov sign-in and a Grants.gov account, and have your organization authorize who can submit.',
        'Check whether the agency uses its own portal as well, such as JustGrants for Department of Justice programs.'
      ] },
      'SAM.gov registration can take several weeks and must be renewed every year. You never need to pay a third party to register.'
    ],
    topic: { who: 'nonprofit' },
    related: ['documents-needed-to-apply', 'indirect-costs', 'why-applications-get-rejected', 'private-grant-or-cooperative-agreement']
  },
  {
    category: 'eligibility-and-requirements',
    slug: 'can-a-new-nonprofit-get-grants',
    question: 'Can a brand-new nonprofit get grants?',
    summary: 'Yes, though many larger funders want a track record. Start small and local, and consider fiscal sponsorship while your tax-exempt status is pending.',
    body: [
      'Some programs require a minimum operating history or audited financials, which rules out new organizations. Others are open to any eligible applicant with a clear plan.',
      { h: 'Where new organizations usually start' },
      { list: [
        'Community foundations and local business giving programs',
        'Small city or state grant programs with simple applications',
        'Fiscal sponsorship while you wait for your IRS determination',
        'Individual donors, whose support later shows funders that the community backs you'
      ] },
      'Very small organizations may be able to apply for tax-exempt status on the shorter IRS Form 1023-EZ. The IRS publishes an eligibility worksheet for it.'
    ],
    topic: { who: 'nonprofit' },
    related: ['what-is-a-fiscal-sponsor', 'documents-needed-to-apply', 'find-local-funders', 'unsolicited-loi-foundations']
  },

  // ─── Grant writing and applications ──────────────────────────────────────
  {
    category: 'grant-writing-and-applications',
    slug: 'letter-of-inquiry',
    question: 'How do I write a strong Letter of Inquiry (LOI)?',
    summary: 'Keep it to one to three pages: who you are, the need, your approach, expected results and the amount requested, tied clearly to the funder\'s priorities.',
    body: [
      'A letter of inquiry asks whether a full proposal would be welcome. Use the funder\'s template and length limit if there is one.',
      { list: [
        'Open with the request: how much, for what, and why this funder.',
        'Describe the need with specific, sourced facts about the people or place affected.',
        'Explain what you will do, for whom and when.',
        'Name two or three results you can actually measure.',
        'Say why your organization can deliver, in a few sentences.',
        'State the amount requested and the total project budget.'
      ] },
      'Our Letter of Inquiry tool builds a first draft from your answers, entirely in your browser.'
    ],
    topic: { who: 'nonprofit' },
    related: ['unsolicited-proposals', 'grant-budget', 'why-applications-get-rejected', 'unsolicited-loi-foundations']
  },
  {
    category: 'grant-writing-and-applications',
    slug: 'unsolicited-proposals',
    question: 'Do foundations accept unsolicited grant proposals?',
    summary: 'Some do, many do not. Look for an open call or inquiry portal, and check the foundation\'s Form 990-PF before writing.',
    body: [
      'Many private foundations fund only organizations they invite or already know. Form 990-PF includes a box a foundation ticks when it gives only to preselected charities and does not accept unsolicited requests.',
      { h: 'Signs you can approach a funder' },
      { list: [
        'A published open call or request for proposals',
        'An inquiry portal or a letter-of-inquiry address',
        'Stated deadlines or a rolling review schedule'
      ] },
      'If a foundation is invitation-only, ask partners and board members whether they can introduce you, and follow its announcements for open calls.'
    ],
    topic: {},
    related: ['letter-of-inquiry', 'find-local-funders', 'individual-or-startup-without-501c3', 'unsolicited-loi-foundations']
  },
  {
    category: 'grant-writing-and-applications',
    slug: 'grant-budget',
    question: 'What should a grant budget include?',
    summary: 'List personnel, direct project costs and overhead, show other income and any match, and explain how you calculated each line.',
    body: [
      { list: [
        'Salaries and benefits, with the share of each person\'s time on the project',
        'Consultants and subawards',
        'Supplies, equipment, travel and space',
        'Indirect costs, at the rate the funder allows',
        'Other funding committed or requested, and any cost share'
      ] },
      'Add a short budget narrative that shows the arithmetic. Totals in the budget, narrative and application form must agree. Some programs exclude items such as vehicles, equipment or general operations, so check before you include them.'
    ],
    topic: {},
    related: ['indirect-costs', 'documents-needed-to-apply', 'letter-of-inquiry', 'matching-grants-no-match']
  },
  {
    category: 'grant-writing-and-applications',
    slug: 'indirect-costs',
    question: 'Can grant money pay for overhead or indirect costs?',
    summary: 'Often yes, within limits. Federal awards allow a de minimis rate of up to 15% without a negotiated rate, and private funders set their own rules.',
    body: [
      'Indirect costs cover things every project relies on, such as rent, accounting and leadership time.',
      { list: [
        'Federal grants: organizations without a negotiated indirect cost rate may generally charge a de minimis rate of up to 15% of modified total direct costs. Some programs set other limits by law.',
        'Foundations: rates vary widely, and some allow none. The guidelines usually say.',
        'Research funders: many publish a fixed cap, so check the award terms.'
      ] },
      'If a cost can be tied directly to the project, such as part of a bookkeeper\'s time, you may be able to budget it as a direct cost instead. Charge each cost only one way.'
    ],
    topic: {},
    related: ['grant-budget', 'federal-grant-registration', 'why-applications-get-rejected', 'private-grant-or-cooperative-agreement']
  },
  {
    category: 'grant-writing-and-applications',
    slug: 'why-applications-get-rejected',
    question: 'Why do grant applications get rejected, and what can I do next?',
    summary: 'The common reasons are poor fit, ineligibility, missed instructions and unclear plans or budgets. Ask for feedback and try the next cycle.',
    body: [
      { list: [
        'The project does not match the funder\'s priorities or geography.',
        'The applicant or cost is not eligible.',
        'Something required was missing, late or over the page limit.',
        'Outcomes are vague, or the budget does not support the plan.',
        'There was simply more good work than money.'
      ] },
      'Ask whether reviewer comments are available, revise against them, and reapply if the funder allows it. Keep several applications in progress so that no single decision carries your year.'
    ],
    topic: {},
    related: ['letter-of-inquiry', 'grant-budget', 'unsolicited-proposals', 'first-time-applicant-financials']
  },

  // ─── Grants by cause ─────────────────────────────────────────────────────
  {
    category: 'grants-by-cause',
    slug: 'mental-health-and-neurodevelopmental-research',
    question: 'What foundations fund mental health and neurodevelopmental research?',
    summary: 'Funders to check include the Simons Foundation Autism Research Initiative, the Brain & Behavior Research Foundation, the Klingenstein Third Generation Foundation and the American Psychological Foundation.',
    body: [
      'Research funding usually goes to investigators at universities, hospitals and research institutes. Listings that are open now appear below.',
      { h: 'Other funders worth watching' },
      { list: [
        'Brain & Behavior Research Foundation: research grants for individual investigators, including early-career scientists.',
        'Klingenstein Third Generation Foundation: child and adolescent mental health.',
        'American Psychological Foundation: psychology research and community-based interventions.',
        'National Institute of Mental Health: federal research funding through NIH.'
      ] },
      'These run on their own cycles. Check each site for current dates and eligibility before planning around them.'
    ],
    topic: { causes: ['neurodevelopmental', 'mental-health'], who: 'researcher' },
    related: ['international-researchers', 'indirect-costs', 'letter-of-inquiry', 'womens-health-and-maternal-care-grants']
  },
  {
    category: 'grants-by-cause',
    slug: 'veterans-and-military-families',
    question: 'What grants support programs for veterans and military families?',
    summary: 'Look at arts-based programs such as Creative Forces, Department of Veterans Affairs grant programs, state veterans agencies and local community foundations.',
    body: [
      'Funding for veterans usually depends on the kind of service you provide: arts and wellbeing, housing, employment or family support.',
      { list: [
        'The VA\'s Supportive Services for Veteran Families program funds organizations that help veteran households with housing stability.',
        'State veterans departments often run smaller grant programs.',
        'Community foundations near military installations frequently support military families.'
      ] }
    ],
    topic: { causes: ['military-veterans'] },
    related: ['federal-grant-registration', 'find-local-funders', 'documents-needed-to-apply', 'housing-homelessness-veteran-grants']
  },
  {
    category: 'grants-by-cause',
    slug: 'stem-and-education',
    question: 'Are there grants for STEM teachers and education programs?',
    summary: 'Yes. Corporate foundations fund classroom STEM projects, and early childhood funders often give within a particular state.',
    body: [
      'Classroom grants are often small and quick to apply for, and many require the school, not an individual teacher, to receive the money.',
      'Teachers can also raise money for specific classroom projects through crowdfunding sites such as DonorsChoose. That is fundraising from donors rather than a grant program.'
    ],
    topic: { causes: ['k12-stem', 'education', 'early-childhood'] },
    related: ['find-local-funders', 'grant-budget', 'what-is-a-fiscal-sponsor', 'school-teacher-university-grants']
  },
  {
    category: 'grants-by-cause',
    slug: 'conservation-water-and-climate',
    question: 'Where can I find grants for conservation, water and climate projects?',
    summary: 'National conservation funders, watershed organizations and state environmental agencies are the main sources, many limited to particular landscapes.',
    body: [
      'Environmental grants are often tied to a specific landscape, species or watershed, so geography is the first thing to check.',
      { list: [
        'The National Fish and Wildlife Foundation runs many regional programs, each with its own request for proposals.',
        'Watershed districts and management organizations offer small community grants.',
        'State environment and natural resource agencies run competitive programs, usually annually.'
      ] }
    ],
    topic: { causes: ['environmental-conservation', 'water-quality', 'climate-resilience'] },
    related: ['find-local-funders', 'grant-budget', 'federal-grant-registration', 'food-security-agriculture-nutrition-grants']
  },
  {
    category: 'grants-by-cause',
    slug: 'community-development-and-job-training',
    question: 'What grants support community development and job training?',
    summary: 'Federal programs, state labor departments and city funds support job creation, apprenticeships, national service and digital access.',
    body: [
      'Many of these programs are run by government agencies, so allow time for registrations and check match requirements.'
    ],
    topic: { causes: ['community-development', 'workforce-development', 'national-service', 'digital-equity'] },
    related: ['federal-grant-registration', 'indirect-costs', 'find-local-funders', 'workforce-training-apprenticeship-grants']
  },

  // ─── International and regional ──────────────────────────────────────────
  {
    category: 'international-and-regional-funding',
    slug: 'organizations-outside-the-us',
    question: 'Can organizations outside the United States get grants from U.S. foundations?',
    summary: 'Yes, some U.S. foundations fund overseas organizations, but they must do extra due diligence, so many give only through intermediaries or by invitation.',
    body: [
      'A U.S. private foundation can grant to a foreign organization after determining it is equivalent to a U.S. public charity, or by taking expenditure responsibility for the grant.',
      { list: [
        'Look for funders that name your country or region in their guidelines.',
        'Consider a U.S. fiscal sponsor or a "friends of" organization.',
        'Ask intermediary funds that regrant in your region.',
        'Check your own country\'s foundations and development agencies too.'
      ] }
    ],
    topic: { place: 'intl' },
    related: ['international-researchers', 'what-is-a-fiscal-sponsor', 'unsolicited-proposals', 'for-profit-and-social-enterprise-grants']
  },
  {
    category: 'international-and-regional-funding',
    slug: 'international-researchers',
    question: 'Can researchers outside the U.S. apply for U.S. private research funding?',
    summary: 'Some programs have no citizenship requirement. Institution rules and excluded countries still apply, so read the eligibility terms.',
    body: [
      'Private research funders set their own rules. The SFARI New Ideas Award, for example, has no citizenship requirement but does not fund institutions in certain countries of concern. Federal programs have separate and often stricter rules for foreign institutions.',
      'Your institution\'s research office can confirm whether it can accept the award terms and indirect cost rate.'
    ],
    topic: { place: 'intl', who: 'researcher' },
    related: ['mental-health-and-neurodevelopmental-research', 'indirect-costs', 'organizations-outside-the-us', 'school-teacher-university-grants']
  },
  {
    category: 'international-and-regional-funding',
    slug: 'find-local-funders',
    question: 'How do I find grants in my state or city?',
    summary: 'Start with your community foundation, city and state agencies, your state nonprofit association and free library access to foundation databases.',
    body: [
      { list: [
        'Find your community foundation through the Council on Foundations locator.',
        'Check city, county and state agency funding pages.',
        'Join your state association of nonprofits (see the National Council of Nonprofits).',
        'Ask your public library about free access to Candid\'s foundation database.',
        'Read the annual reports of similar local organizations to see who funds them.'
      ] },
      'Use the state selector in the search bar above to see listings here that cover your area.'
    ],
    topic: {},
    related: ['can-a-new-nonprofit-get-grants', 'unsolicited-proposals', 'documents-needed-to-apply', 'california-nonprofit-grants']
  },
  {
    category: 'international-and-regional-funding',
    slug: 'native-american-and-tribal-communities',
    question: 'What funding is available for Native American and tribal communities?',
    summary: 'Sources include Running Strong for American Indian Youth, the federal Administration for Native Americans and Native-led funders such as First Nations Development Institute.',
    body: [
      'Check whether a program is open to tribal governments, Native-led nonprofits, individuals or all three, because the rules differ.',
      { list: [
        'Administration for Native Americans (part of HHS): competitive grants for community and economic development and language preservation.',
        'First Nations Development Institute: grants to Native-led programs and tribes.',
        'Many general federal programs also list federally recognized tribes as eligible applicants.'
      ] }
    ],
    topic: { causes: ['native-american'] },
    related: ['federal-grant-registration', 'find-local-funders', 'documents-needed-to-apply', 'tribal-and-native-youth-grants']
  },

  // ─── High-intent questions ───────────────────────────────────────────────
  {
    category: "regional-and-state-grants",
    slug: "california-nonprofit-grants",
    question: "How do I find grants for nonprofits and community projects in California?",
    summary: "Start with the California Grants Portal, then add state agencies, your community foundation and national programs open to California applicants.",
    body: ["The California Grants Portal at grants.ca.gov lists grants and loans offered by state agencies, so it is the best first search. Agencies such as the California Arts Council also run their own programs. For private money, look at your county or regional community foundation and at statewide funders such as The California Endowment, which focuses on health.", { h: "Tips before you apply" }, { list: ["Keep your registration with the California Attorney General's Registry of Charities and Fundraisers current, because funders check it.", "Confirm your standing with the Secretary of State and Franchise Tax Board.", "Check whether a state grant reimburses costs after you spend them, so you can plan cash flow.", "Search by county as well as by topic: many programs serve only certain areas."] }, "National programs are often open to California organizations too. The listings below include those, so read each one's guidelines for any priority regions."],
    topic: { who: "nonprofit", place: "CA" },
    related: ["sacramento-northern-california-grants", "texas-florida-new-york-grants", "find-local-funders", "private-grant-or-cooperative-agreement"],
    pro: true
  },
  {
    category: "regional-and-state-grants",
    slug: "sacramento-northern-california-grants",
    question: "What foundations and state programs fund nonprofits in Sacramento and Northern California?",
    summary: "Check the Sacramento Region Community Foundation, county community foundations, regional health funders, city and county programs and the state grants portal.",
    body: ["In the Sacramento region, start with the Sacramento Region Community Foundation and with neighbors such as the Yolo, Placer and El Dorado community foundations. Sierra Health Foundation is a long-standing health funder in Northern California. Farther north, look at the North Valley Community Foundation, Shasta Regional Community Foundation and Humboldt Area Foundation.", { list: ["City of Sacramento and Sacramento County funding pages, including arts and culture programs", "The California Grants Portal for state agency programs", "Local utilities, banks and employers with community giving programs", "Your county supervisor's office, which often knows about local funding rounds"] }, "Each funder sets its own service area, so check that your county is covered before you write. Calling a program officer first is usually welcome and saves wasted applications."],
    topic: { who: "nonprofit", place: "CA" },
    related: ["california-nonprofit-grants", "find-local-funders", "unsolicited-loi-foundations", "first-time-applicant-financials"],
    pro: true
  },
  {
    category: "regional-and-state-grants",
    slug: "texas-florida-new-york-grants",
    question: "How do I find state and local grants in Texas, Florida, and New York?",
    summary: "Each state has its own system: Texas eGrants and state agencies, Florida agency programs, and New York's Statewide Financial System with prequalification.",
    body: ["Texas has no single portal for every grant. The Office of the Governor's eGrants system mainly covers public safety and criminal justice, while bodies such as the Texas Commission on the Arts run their own applications. In Florida, search agency by agency; the Department of State's Division of Arts and Culture, for example, has its own grants system.", "New York asks most nonprofits to register in the Statewide Financial System (SFS) and be prequalified before the application deadline. Registering alone is not prequalification, and the state reserves several business days to review a complete submission, so start early.", { h: "In all three states" }, { list: ["Find your community foundation and city or county funding pages.", "Join your state association of nonprofits for alerts.", "Keep state charity registration and annual filings up to date."] }],
    topic: { who: "nonprofit", place: "us" },
    related: ["california-nonprofit-grants", "rural-community-development-grants", "find-local-funders", "matching-grants-no-match"],
    pro: true
  },
  {
    category: "regional-and-state-grants",
    slug: "rural-community-development-grants",
    question: "Where can rural nonprofits and small towns find community development grants?",
    summary: "USDA Rural Development is the main federal source, alongside state rural offices, community foundations and regional development organizations.",
    body: ["USDA Rural Development runs programs built for rural places. Community Facilities funds essential buildings and equipment, such as clinics and fire stations, mostly through loans with some grants. Rural Business Development Grants support small business growth, and the Rural Community Development Initiative helps organizations build capacity in housing and community development.", { list: ["Call your USDA Rural Development state office before applying: it can tell you which program fits.", "Check the population limit, since each program defines \"rural\" differently.", "Ask your regional council of governments or development district for application help.", "Plan for a mix of grant and loan, which is common for buildings."] }, "Smaller communities can also look to community foundations, electric and telephone cooperatives and state community development block grant programs run for non-metro areas."],
    topic: { causes: ["community-development", "economic-development"] },
    related: ["texas-florida-new-york-grants", "community-development-and-job-training", "matching-grants-no-match", "federal-grant-registration"],
    pro: true
  },
  {
    category: "eligibility-and-applicant-types",
    slug: "for-profit-and-social-enterprise-grants",
    question: "Can a for-profit startup or social enterprise apply for grants?",
    summary: "Yes, but only where a program says so. Look for research, workforce and economic development programs that name for-profit applicants.",
    body: ["Most foundation grants go to nonprofits, but some government programs and a few private ones accept businesses. The best known are the federal SBIR and STTR programs, which fund research and development by small companies through agencies such as the National Science Foundation and the National Institutes of Health.", { list: ["Read the eligibility list: \"for-profit organizations\" or \"small businesses\" must appear.", "Check state economic development and workforce agencies.", "Partner with a nonprofit or university that can lead the application.", "Expect limits on profit, ownership and how results may be used."] }, "A social enterprise structured as an LLC or benefit corporation is still a business for most funders. A fiscal sponsor may help with a charitable project, but it cannot be used simply to pass grant money to a company."],
    topic: { who: "startup" },
    related: ["individual-or-startup-without-501c3", "what-is-a-fiscal-sponsor", "workforce-training-apprenticeship-grants", "private-grant-or-cooperative-agreement"],
    pro: true
  },
  {
    category: "eligibility-and-applicant-types",
    slug: "school-teacher-university-grants",
    question: "How do public schools, K–12 teachers, and universities find education and STEM grants?",
    summary: "Teachers usually apply through their school; universities apply through a research office. Look at corporate, local and federal education funders.",
    body: ["For K–12, start close to home with your district's education foundation, community foundation and local employers. Corporate funders such as Toshiba America Foundation support classroom STEM projects. State education departments and the U.S. Department of Education run larger programs, usually applied for by a district rather than one teacher.", "Universities and colleges have more federal routes, including the National Science Foundation and the Institute of Education Sciences. Faculty should contact their sponsored research office early, because it submits the application and approves the budget.", { list: ["Ask your principal or district office for approval before applying.", "Tie the request to a learning goal you can measure.", "Check whether after-school clubs, salaries or devices are excluded."] }],
    topic: { causes: ["k12-stem", "education", "higher-education-access", "early-childhood"], who: "school" },
    related: ["stem-and-education", "matching-grants-no-match", "first-time-applicant-financials", "federal-grant-registration"],
    pro: true
  },
  {
    category: "eligibility-and-applicant-types",
    slug: "tribal-and-native-youth-grants",
    question: "What grants and fellowships are available for Tribal organizations and Native American youth?",
    summary: "Look at the Administration for Native Americans, Native-led funders, youth programs such as Dreamstarter and federal programs that list tribes.",
    body: ["Tribal governments and Native-led nonprofits can apply to the Administration for Native Americans, part of HHS, for community, economic and language programs. Many other federal programs list federally recognized tribes as eligible. First Nations Development Institute makes grants to Native-led programs.", "For young people, Running Strong for American Indian Youth runs Dreamstarter grants for ages 18 to 30 with a mentor organization. The Udall Foundation offers a Native American Congressional Internship, and the American Indian College Fund offers scholarships.", { list: ["Check whether a program accepts tribal governments, nonprofits, individuals or all three.", "Allow time for any tribal resolution the application requires.", "Ask whether your tribe has its own grants office that can help."] }],
    topic: { who: "tribal", prefer: "native-american" },
    related: ["native-american-and-tribal-communities", "school-teacher-university-grants", "federal-grant-registration", "matching-grants-no-match"],
    pro: true
  },
  {
    category: "eligibility-and-applicant-types",
    slug: "churches-and-faith-based-grants",
    question: "Can churches and faith-based nonprofits apply for foundation and government grants?",
    summary: "Often yes. Federal programs accept faith-based groups on equal terms, but direct federal funds cannot pay for worship or religious instruction.",
    body: ["Faith-based organizations may compete for federal grants on the same basis as other applicants. Direct federal funding cannot support explicitly religious activities such as worship, religious instruction or proselytizing, which must be kept separate in time or place, and people you serve cannot be turned away because of their religion.", "Foundations set their own rules. Some welcome congregations for food, shelter or youth programs, while others do not fund religious organizations at all. Churches are generally treated as tax-exempt without applying to the IRS, but many funders still ask for a determination letter.", { list: ["Describe the community service and who benefits, open to all.", "Keep separate books for grant-funded work.", "Consider a related 501(c)(3) if funders ask for one."] }],
    topic: { who: "nonprofit" },
    related: ["food-security-agriculture-nutrition-grants", "housing-homelessness-veteran-grants", "documents-needed-to-apply", "unsolicited-loi-foundations"],
    pro: true
  },
  {
    category: "grants-by-cause",
    slug: "workforce-training-apprenticeship-grants",
    question: "What grants fund workforce development, job training, and apprenticeship programs?",
    summary: "Sources include the U.S. Department of Labor, state labor departments, local workforce boards, AmeriCorps and employer-linked funders.",
    body: ["Much workforce money is public. The Department of Labor's Employment and Training Administration runs competitive grants, including programs such as YouthBuild, and many states offer apprenticeship expansion grants through their labor departments. Apprenticeship.gov explains registered apprenticeship and lists related funding news.", { list: ["Meet your local workforce development board, which directs federal job training funds.", "Line up employer partners who will hire or host trainees.", "State how many people will train, finish and be placed in jobs.", "Budget for support such as transportation and child care where allowed."] }, "Community colleges, unions and industry associations are common partners. Some programs accept businesses as well as nonprofits, so check who may lead."],
    topic: { causes: ["workforce-development", "national-service", "economic-development"] },
    related: ["community-development-and-job-training", "for-profit-and-social-enterprise-grants", "matching-grants-no-match", "private-grant-or-cooperative-agreement"],
    pro: true
  },
  {
    category: "grants-by-cause",
    slug: "food-security-agriculture-nutrition-grants",
    question: "Where can nonprofits find food security, urban agriculture, and nutrition grants?",
    summary: "Look at USDA programs, state agriculture and food security offices, community and health foundations and local food funders.",
    body: ["USDA supports food work through several competitive programs, including Community Food Projects, the Gus Schumacher Nutrition Incentive Program and Urban Agriculture and Innovative Production grants. Each runs on its own cycle and some may not be offered every year, so check the current notice before planning.", { list: ["Check your state agriculture department and any state food security office.", "Ask health systems and health foundations about food as medicine funding.", "Talk to your regional food bank about pass-through grants.", "Show need with local data and describe how food reaches people."] }, "Equipment such as refrigeration and vehicles is excluded by some funders and welcomed by others, so read the allowable costs first."],
    topic: { causes: ["food-security", "sustainable-agriculture"] },
    related: ["churches-and-faith-based-grants", "rural-community-development-grants", "matching-grants-no-match", "first-time-applicant-financials"],
    pro: true
  },
  {
    category: "grants-by-cause",
    slug: "womens-health-and-maternal-care-grants",
    question: "What foundations and federal programs fund women's health and maternal care?",
    summary: "The Health Resources and Services Administration is a key federal funder, with state health departments, health foundations and women's funds.",
    body: ["At the federal level, the Health Resources and Services Administration's Maternal and Child Health Bureau funds maternal and child health programs, and the Office on Women's Health at HHS runs smaller initiatives. States receive Title V Maternal and Child Health Block Grant funds and often contract with community organizations.", { list: ["Ask your state health department how local groups can take part.", "Look for women's funds at community foundations.", "Check health conversion foundations that serve your region.", "Bring data on outcomes and access in the community you serve."] }, "Federal notices are detailed and due dates are firm. Register early and read the eligibility and match terms before you invest in a proposal."],
    topic: { causes: ["womens-health", "public-health"] },
    related: ["federal-grant-registration", "private-grant-or-cooperative-agreement", "mental-health-and-neurodevelopmental-research", "first-time-applicant-financials"],
    pro: true
  },
  {
    category: "grants-by-cause",
    slug: "housing-homelessness-veteran-grants",
    question: "How do I find grants for affordable housing, homelessness prevention, and veterans?",
    summary: "Combine HUD programs through your local Continuum of Care, VA grants, Federal Home Loan Bank funds and private housing funders.",
    body: ["Much homelessness funding flows through your area's Continuum of Care, which coordinates applications for HUD funds. Emergency Solutions Grants and HOME funds usually come through states, cities and counties. For veterans, the VA's Supportive Services for Veteran Families and Grant and Per Diem programs fund community organizations.", { list: ["Join your local Continuum of Care before you need the money.", "Ask a Federal Home Loan Bank member about its Affordable Housing Program.", "For buildings, show site control, financing and long-term operations.", "Track who you house and how long they stay housed."] }, "Private funders such as The Home Depot Foundation support veteran housing. Capital projects usually need several sources, so plan the whole stack early."],
    topic: { causes: ["affordable-housing", "military-veterans"] },
    related: ["veterans-and-military-families", "matching-grants-no-match", "churches-and-faith-based-grants", "first-time-applicant-financials"],
    pro: true
  },
  {
    category: "grant-writing-and-strategy",
    slug: "private-grant-or-cooperative-agreement",
    question: "What is the difference between a private foundation grant and a federal cooperative agreement?",
    summary: "A foundation grant follows the funder's agreement. A cooperative agreement is federal funding where the agency takes a substantial role in the work.",
    body: ["A private foundation grant is money a foundation gives for a purpose set out in its grant letter or agreement. Reporting is often light, and the terms are the foundation's own. A federal cooperative agreement is a form of federal assistance in which the agency expects to be substantially involved, for example by helping shape activities or approving stages of work.", { list: ["Federal awards follow the Uniform Guidance (2 CFR 200) on costs, procurement, records and audits.", "Cooperative agreements spell out the agency's role in the notice and award terms.", "Foundation money can usually be requested with less paperwork.", "Federal awards are often larger and paid by reimbursement or drawdown."] }, "Before applying for a cooperative agreement, check that your staff can meet the reporting load and that you are comfortable with agency involvement."],
    topic: { who: "nonprofit" },
    related: ["federal-grant-registration", "indirect-costs", "first-time-applicant-financials", "unsolicited-loi-foundations"],
    pro: true
  },
  {
    category: "grant-writing-and-strategy",
    slug: "unsolicited-loi-foundations",
    question: "How do I find foundations that accept unsolicited Letters of Inquiry (LOIs)?",
    summary: "Look for an inquiry portal or stated LOI process, check Form 990-PF and use foundation databases before you write.",
    body: ["A foundation that accepts unsolicited inquiries usually says so: look for \"how to apply\", \"letters of inquiry\" or an online portal with dates. Form 990-PF shows whether a foundation gives only to preselected organizations, and lists past grants so you can see what it really funds.", { list: ["Use Candid's database, often free through public libraries.", "Read similar organizations' annual reports to find their funders.", "Confirm your location and budget size fit the guidelines.", "Send a short, specific inquiry and follow the page limit exactly."] }, "The listings here show whether you can apply or inquire without an invitation. Open the readiness panel on any card to see it, then confirm on the funder's site."],
    topic: { who: "nonprofit" },
    related: ["letter-of-inquiry", "unsolicited-proposals", "first-time-applicant-financials", "california-nonprofit-grants"],
    pro: true
  },
  {
    category: "grant-writing-and-strategy",
    slug: "first-time-applicant-financials",
    question: "What financial documents and budgets do first-time grant applicants need ready?",
    summary: "Have an organization budget, project budget, recent financial statements, Form 990 and your IRS determination letter ready.",
    body: ["Funders want to see that you can manage money. Prepare this year's organization budget, a project budget with a short explanation of each line, your most recent year-end financial statements and your latest Form 990. New organizations without a full year can show a current statement of income, expenses and balances.", { list: ["List other funding you have and have requested.", "Show how you calculated salaries, supplies and indirect costs.", "Keep a bank account in the organization's name and have two people review spending.", "Ask early whether an audit or financial review is required."] }, "Organizations that spend $1,000,000 or more in federal awards in a fiscal year generally need a Single Audit. Some states and foundations require audits at lower levels."],
    topic: { who: "nonprofit" },
    related: ["grant-budget", "documents-needed-to-apply", "can-a-new-nonprofit-get-grants", "matching-grants-no-match"],
    pro: true
  },
  {
    category: "grant-writing-and-strategy",
    slug: "matching-grants-no-match",
    question: "How do matching grants work, and how do I find grants with no match required?",
    summary: "A match is the share you must supply in cash or donated resources. Search guidelines for \"no cost sharing\" to find grants without one.",
    body: ["A matching grant requires you to bring part of the project cost. A 1:1 match means one dollar of yours or another source for each grant dollar. Some funders accept in-kind contributions such as donated space or volunteer time, while others require cash. Federal programs call this cost sharing and expect you to document it.", { list: ["Look for \"no match required\" or \"no cost sharing\" in the guidelines.", "Check whether other federal money can count: usually it cannot.", "Get written commitments from partners before you apply.", "Do not offer extra match unless the funder asks for it."] }, "The listings below state that no match or cost sharing is required. Terms change between cycles, so confirm in the current guidelines."],
    topic: { noMatch: true },
    related: ["grant-budget", "first-time-applicant-financials", "rural-community-development-grants", "private-grant-or-cooperative-agreement"],
    pro: true
  }
])
