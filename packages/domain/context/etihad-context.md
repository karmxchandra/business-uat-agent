# Etihad PPE flight booking journey context

**Purpose:** Planner context for generating Etihad airline booking UAT cases and Playwright-ready steps.

**Observed environment:** `https://www.ppe.etihad.com/en-in/` opened on 18 November 2026. The journey redirected to the PPE booking application on `ppe-digital.etihad.com`. Use the project’s configured base URL from `.env` at execution time; do not put a URL in test data or hard-code the live redirect in generated cases. This is a point-in-time observation of the PPE UI. Labels, available flights, dates, fares, payment methods, and page layout can change.

**Observed test journey:** Round trip, Abu Dhabi (AUH) to Mumbai (BOM), 1 adult, Economy, 2 December 2026 outbound and 9 December 2026 return. One Economy Basic fare was selected for each leg. This data demonstrates the workflow only; it is not a fixed business rule or reusable default test data.

## Business journey map

1. **Flight search** — Choose trip type (Round trip, One way, or Multi-city), origin, destination, dates, passenger counts, and cabin. Search initiates flight selection. Airport selection uses suggestions after entering a city/airport.

2. **Outbound flight and fare** — Review available flights for the selected date and choose a flight and fare family. The observed list showed fare families including Basic, Value, Comfort, Deluxe, and a Business upgrade option. Fare names and availability depend on route/date.

3. **Return flight and fare** — For round trips, choose a return flight and fare. One-way journeys should skip the return selection. Flight summaries show airports, dates, local times, duration, stops, and selected cabin/fare.

4. **Guest details** — Provide required passenger title, first name, and last name. Optional loyalty-programme and Etihad Guest/Wi-Fi enrollment controls were shown. Contact details include country code/phone and email; the contact section can associate a guest with contact information. Avoid real personal data in automated runs; use approved synthetic test data and PPE-only accounts.

5. **Seat selection** — Seat map is shown per flight leg, with traveler selection and seat availability/prices. Seat categories and prices vary. The observed UI offered **Add seats later**; choosing it prompted a confirmation to continue without a seat. Seat selection is optional in the observed flow.

6. **Bags** — Extra baggage can be configured per leg and passenger. The observed Basic fare showed no checked baggage included and 7 kg cabin baggage; the UI indicated extra bags may be added up to 32 kg per bag. Continuing with no extra baggage displayed a **No bags to check in?** confirmation explaining the checked-baggage exclusion. Baggage allowances are fare- and route-dependent; verify the actual selected fare rules rather than asserting these values universally.

7. **Extras** — Optional add-ons were shown: Lounge Access, Priority Access, Donation, and Carbon offset, each with an **Add** action and displayed “From” price. The page offered **Continue without extras**. Add-ons and prices can vary; do not add paid options unless the test case explicitly requires it and has an approved test scenario.

8. **Payment** — The payment page asked **How would you like to pay?** Observed options were Credit/Debit cards, Apple Pay, Etihad Wallet, Jaywan, PayPal, Installments, Tamara, and Gpay (availability can depend on locale/session). Credit/debit card fields included card number, cardholder name, expiry, CVV/CVC, email, and billing country. Ticket terms were expandable; the page had a checkbox to agree to terms and fare rules and a **Pay now** button. The observed total was shown as inclusive of taxes and fees. Stop at this page for exploration/context; never submit payment or accept terms as part of generic discovery.

## Page-level planner cues

| Page | User-facing controls and information observed | UAT assertions that fit the journey |

|---|---|---|

| Search | Round trip / One way / Multi-city; origin and destination; date selectors; passenger/cabin controls; Search | Search configuration reflects selected route, trip type, dates, passenger counts, and cabin; airport choices come from suggestions |

| Flight selection | Date/fare strip; flight cards; flight times, duration, stops, fare families and conditions; selected-flight summary | User can compare available options and selected flight/fare appears in itinerary summary; assert schedule/fare only when specified by test data or a business rule |

| Guest details | Passenger title/name; optional loyalty/enrollment; contact number and email; marketing opt-ins | Required traveler/contact validation; entered traveler is associated with booking; optional marketing preferences are not assumed to be required |

| Seats | Per-leg seat map and traveler tabs; seat prices/categories; Add seats later | Selected seat is reflected in summary; if seat is optional, user can proceed without selecting one; unavailable seats cannot be selected |

| Bags | Per-leg passenger tabs; included baggage text; extra-baggage quantity control; Back/Continue | Selected baggage quantity is reflected in fare/summary; no-bag continuation warning should describe relevant fare allowance; do not hard-code allowances across fares |

| Extras | Optional service cards with descriptions, starting prices and Add; Continue without extras | Optional extras can be skipped; selected extras appear in itinerary/price summary; verify price recalculation where the case specifies it |

| Payment | Payment-method choices; card fields; billing country; ticket terms and fare-rule agreement; total; Pay now | Payment choices and required-field validation can be tested without submitting payment; payment totals reconcile with selected itinerary/add-ons; generic journey exploration stops before Pay now |

## Rules for the test planner

- Keep cases UAT-centric: describe a traveler’s business goal and meaningful booking outcome, not DOM behavior or implementation details.

- Treat each flight search and booking as one independent journey. Use reusable setup flows for route/date search, flight/fare selection, traveler entry, seat skip/selection, bag skip/selection, and extras skip/selection.

- For an airport: click the origin/destination field, enter the requested city or airport, wait for suggestions, then select the matching suggestion. Do not assume typed text alone selects the airport.

- For a round trip: select outbound and return flight/fare. For one way: do not create a return-flight step. For multi-city: only generate the additional segments when the requirement explicitly describes them.

- Passenger names, phone, email, loyalty number, payment information, and billing address are inputs, not business rules. Use synthetic approved PPE data. Do not include payment card values in a plan or test data.

- Payment-method availability, dates, prices, flight inventory, seat availability, add-on inventory, baggage allowance, promotions, and currencies are dynamic. Assert them only when the approved test case provides a business expectation or a controlled fixture.

- Use the exact UI label as observed only as a locator hint. Prefer accessible role/name/label locators and validate saved locators against the current UI before reuse. Do not encode CSS selectors or generated IDs in planner steps.

- The booking timeline observed was Flights → Guests → Seat selection → Bags → Extras → Payment. Treat omitted optional stages and route variations as conditional, not failures.

- Discovery may open the payment page but must stop before selecting/entering payment credentials, agreeing to ticket terms, or pressing **Pay now**. Never place a real booking or transmit card data during planner exploration.

## Project step vocabulary mapping

Use only action types already supported by the project’s typed action-plan schema/executor. If an action below is not currently implemented, do not invent a new step string in a generated case; extend and validate the executor first.

- Open application (resolve the URL from environment configuration)

- Click a named control

- Enter a specified value in a named field

- Select airport suggestion

- Select date

- Select flight and fare (only if implemented as a typed action; otherwise use supported click actions plus explicit verification)

- Increase/decrease passenger or baggage count (only if implemented)

- Select seat / continue without seat (only if implemented)

- Continue without bags / extras (only if implemented)

- Verify value, selected option, message, summary, or page navigation

The planner must not invent generic steps such as “complete booking” or “proceed to payment.” It should emit small, target-specific actions that map to supported executor actions, and keep business validations in the case’s expected outcome/schema fields.

## Observation limitations

- This file records the visible PPE journey and labels observed during one session, not a complete airline policy document.

- No account login, loyalty enrollment, seat purchase, baggage purchase, add-on purchase, payment submission, or ticket booking was completed.

- Search and booking inventory, currency/price, payment methods, consent defaults, form requirements, and optional flows must be re-observed in the target environment before asserting them as current behavior.

---

# Additional cabin, Red Eye, seat and lounge context

**Observation date:** 18 November 2026, PPE. The following observations came from separate live searches: AUH–BOM in Economy and Business, and AUH–LHR in First. Inventory and prices are illustrative only. No booking was paid or confirmed.

## Cabin and fare family observations

The search results show cabin options per flight card. Opening **View** expands the fare-family cards and their benefits; a selected fare proceeds through the booking flow. The displayed fares, brands, seat inventory, prices, and benefits depend on the route, aircraft, date, and availability.

| Cabin observed | Fare families visible in the inspected results | Other cabin/upgrade option observed | Notes from the displayed fare details |

|---|---|---|---|

| Economy, AUH–BOM | Basic, Value, Comfort, Deluxe | No separate “Upgrade to Business” fare card was verified in this search | Basic showed 7 kg cabin baggage only and no checked baggage; Value showed 25 kg checked baggage; Comfort 30 kg; Deluxe 40 kg. Basic showed “Not eligible to upgrade”; Value/Comfort showed upgrade eligibility; Deluxe showed a miles-upgrade benefit. Seat and refund/change conditions varied by family. |

| Business, AUH–BOM | Value, Comfort, Deluxe; no Basic card in the inspected results | A separate **Upgrade to First** option appeared under the Business fare choices | Value showed 35 kg checked baggage and 12 kg cabin baggage; Comfort 40 kg checked baggage; Deluxe 50 kg. Upgrade eligibility, lounge, priority access, chauffeur and seat benefits varied by fare. The Business Value fare was selected for a one-way PPE journey. |

| First, AUH–LHR | Comfort and Deluxe; no Basic or Value card in the inspected results | No further upgrade from First was shown | First was available on the inspected A380 flight. Comfort showed 50 kg checked baggage; Deluxe 60 kg. The cabin showed complimentary lounge/priority services in the booking summary. |

On the inspected Business result, **Upgrade to First** was a separate option with a displayed incremental price. On Economy, no separate upgrade card was confirmed; upgrade eligibility appeared as a benefit on some fare families. Do not assume every fare family is offered in every cabin or that every route offers every cabin. If a test requires a specific cabin/fare combination, make the expected availability explicit or use controlled inventory.

## Red Eye / next-day departure result behavior

On the AUH–BOM results for travel dated 2 December 2026, the results included a 02:25 AUH departure on 3 December under a dedicated heading **“Next day departure on 03, Dec”**. The same result pattern appeared on a later one-way search as **“Next day departure on 04, Dec”**. The flight card inside the section retained the flight number, local departure/arrival times, route, duration, **Details**, and cabin/fare **View** controls. Thus, in this session, next-day eligible options were separated by a date-specific section and remained inspectable/selectable.

The requirement’s eligibility threshold is local departure-station time: after 00:00 and before 03:00. The observed example was 02:25 AUH. Test the boundary explicitly if required (00:00, 02:59, 03:00), and verify selected-date flights remain outside the next-day group. Do not assert that every 00:00–03:00 flight belongs to the next calendar day; classify by the actual local departure date relative to the selected travel date. The observed UI wording was date-specific rather than the exact generic phrase “Next Day Departure.”

## Seat selection behavior

- The seat page is organized by flight leg and traveler. The observed tabs showed the route (for example, AUH–BOM or AUH–LHR) and passenger name/seat state. Aircraft type changed by itinerary (A321LR for AUH–BOM; A380 for AUH–LHR).

- **Add seats later** was available. Clicking it opened a confirmation titled **“Continue without a seat selection?”** with explanatory text and a **Continue** choice. Confirming it moved to baggage without selecting a seat.

- The First A380 map showed some free seats and reserved Residence seats (1A/1C). The seat page also offered **Add Residence** as a separate paid option. The displayed Residence price was AED 14,660 in that session; it was not added.

- On the Business Value A321LR map, the visible available seats showed prices of AED 320–330 even though the fare details also listed free seat selection. This is an observed inconsistency that should be checked against the final seat category, fare rules, and selected seat; do not encode those prices as stable rules.

- The earlier Economy Basic seat map showed priced seat categories. Seat availability and prices can change. For reusable tests, assert the category/price relationship only when the expected category and fare are part of the test data or controlled fixtures.

## Etihad Booking Extras and SSR Context

### Scenario data takes precedence

For each test case, use that case's `test_data` as the source of truth for

trip type, airports, travel dates, passenger breakdown, cabin, fare family,

and selected itinerary.

The scenario under test is a flight from New York to Mumbai for 2 passengers,

in Business cabin, using the Value fare family. Read exact airport codes,

passenger types, trip type, and travel dates from `test_data`. Do not assume

which New York airport is intended or that “2 passengers” means 2 adults unless

the structured data says so.

Select the Value fare only if that fare is shown for the selected Business

flight. If it is unavailable, report the dependency; do not substitute another

fare family.

Do not copy AUH, LHR, CDG, or any airport-specific behavior from another

scenario. Use an airport in this test only when it appears in this test's

`test_data` or in the live itinerary.

If the test checks outbound and return extras separately, the test data must

specify a round trip and include both segments and dates. For a one-way trip,

do not create return-leg steps.

### Booking journey to the Extras page

Use the shortest journey needed to reach Extras:

1. Open Application.

2. Search using the Home Page search data in this test case.

3. Select the Business flight and Value fare for each required leg, using the

   Flight Selection data.

4. Enter guest information only when required, using the approved synthetic

   guest profile.

5. Continue through seat and baggage pages without selecting anything unless

   either page is under test.

6. Reach the Extras page.

Keep each action as its own step when the scenario validates that action or

page. Do not combine multiple clicks, selections, and validations in one step.

### Discovering bookable Extras and SSRs

On the actual booking Extras page, inspect the visible UI for this itinerary.

Record each add-on/SSR that is actually displayed and whether it is available,

included, paid, or unavailable for the selected route, cabin, fare, passenger,

and leg.

Create a separate test case for each visible, bookable add-on/SSR being

validated. Do not put several unrelated add-ons into one combined test case.

Do not assume that every option advertised on the public Travel Extras page is

available as a booking-page SSR.

For each add-on/SSR, use separate steps as applicable:

1. Verify the add-on/SSR tile is shown, hidden, or unavailable as required by

   the scenario.

2. Open that add-on's details.

3. Verify its displayed description and eligibility.

4. Verify whether it is included or paid and capture the displayed price.

5. Select the passenger, segment, or option using the controls actually shown.

   Use a separate step for each selection.

6. Click Add or the equivalent control.

7. Verify the add-on shows as selected.

8. Continue from the add-on details if the UI requires it.

9. Verify the Extras summary lists the correct add-on, passenger, leg, and

   displayed price.

10. Verify the updated total only when the UI displays a total and the

    requirement expects that check.

Never combine “open details, select, add, and verify” into one step. Keep each

action and each validation distinct and in page order.

If the UI presents separate outbound and return choices, validate those choices

in separate steps. Add outbound and return selections separately, then verify

the summary after each addition. Do not claim that selection is per-leg unless

the live UI visibly provides separate leg controls.

Do not assume lounge location, paid/included status, passenger eligibility,

discounts, child pricing, or availability from another route or airport.

Use only the currently selected itinerary and the live UI. If the displayed

behavior is unclear, raise a business clarification or an automation

dependency instead of inventing the rule.

### UI exploration and automation evidence

When a control or step is not clear, inspect the current page snapshot and

screenshot before deciding the next action. Retry a missing or ambiguous

control up to three times using fresh page evidence. If it still cannot be

identified, record what is missing and continue with other supported test

cases; do not fabricate a locator or UI action.

Use simple business language in steps and include the relevant data section

name, such as “Home Page search data”, “Flight Selection data”, or “Extras

data”. Keep concrete step values consistent with `test_data`.

## SSR and lounge access behavior

### Business Value booking flow

For the selected Business Value AUH–BOM journey, the Extras page displayed an information banner: **“Your Business Value fare doesn’t include lounge access. Purchase access now to enjoy the lounge before your flight.”** It showed a **Lounge Access** tile with an **Add** action and a session price of AED 590. It also showed Donation and Carbon offset offers and Priority Access as **1 x Added / Included**.

Opening **Add** navigated to an internal lounge page headed **“Business Lounge access.”** The page showed:

- Location/description for the Zayed International Airport lounge in Abu Dhabi.

- A 4-hour lounge-access option, priced at AED 590 per guest in this session.

- A passenger checkbox for each traveler; it was unchecked before any purchase selection.

- Lounge description and amenities: Wi-Fi, Conference, Flight information, Disabled Access, and Shower facilities.

- A notice that lounge-access payments are non-refundable.

- Back and Continue controls.

The lounge passenger checkbox was not selected and Continue was not used. No paid lounge, seat, donation, carbon offset, or other ancillary was added or purchased. For this AUH-origin itinerary, the page presented AUH lounge details only; the requested global outstation lounge behavior was **not verified** in this session.

### First cabin lounge behavior

The First Comfort booking showed **First class lounge — 1 x Added — Included** on the Extras page. Opening **View** showed a **First Class Lounge** detail page for Zayed International Airport in Abu Dhabi, with complimentary access for four hours and the passenger checkbox disabled and selected. The page listed amenities including international cuisine and fine wines, afternoon tea, semi-private cocoons, chaise lounges, and private suites with ensuite showers. This is the included-lounge path and differs from the Business Value paid-selection path.

### Business Value validation and payment boundary

After returning from the lounge detail page, the Business Value Extras page still offered **Continue without extras**. Clicking it produced a blank overlay in the browser with no accessible dialog text, and the Business Value run did not reach its Payment page. The cause and whether this corresponds to the stated non-selection validation popup could not be verified from the visible/accessibility content. Record this as an exploration blocker to reproduce and inspect in PPE; do not treat the blank overlay as proof of the intended validation message.

The earlier Economy Basic journey in this context reached the Payment page, where payment methods, card/billing fields, fare-rule agreement, total, and **Pay now** were observed. No payment was submitted. No Business Value or First fare payment was attempted.

## Supplied story context and planner requirements

The following product requirements were supplied for planner use. Treat them as the acceptance source of truth; the PPE observations above are current UI evidence and do not replace these requirements.

### Story 1 — Purchase global lounge access during booking

**User story:** As a Business Value user booking a flight, purchase lounge access for global airports to enjoy lounge facilities.

**Fare brand mapping:** Per the supplied domain context, **JVALUE** and **JGVALUE** refer to Business Value fare brands.

**Required behavior:** Lounge access must be purchasable for eligible global airports on JVALUE/JGVALUE, with an ancillary tile in the booking flow’s Extras section. The internal lounge page must show the selected airport’s details. Users can choose one or more passengers. Show lounge prices and applicable discounts, and support both paid and complimentary scenarios. Preserve existing AUH/LHR behavior and the existing lounge-non-selection validation popup for JVALUE/JGVALUE.

**Content/configuration requirements:** AEM must configure airport lounge images, heading, sub-heading, and amenities. Show an airport-specific image when configured and a generic fallback otherwise. Lazy-load images in the same manner as the referenced Residence image implementation.

**Planner scenarios to derive:** eligible JVALUE and JGVALUE with a global outstation lounge; one versus multiple travelers; selected passenger/price recalculation; discount shown when applicable; complimentary lounge; no airport-specific image fallback; airport-specific heading/sub-heading/amenities; non-eligible fare cannot purchase; missing lounge selection triggers the existing validation; AUH and LHR regression; booking-flow tile visibility and selected lounge in booking summary.

### Story 2 — Purchase global lounge access after booking

**User story:** As a Business Value user after completing a booking, purchase global lounge access from the post-booking Extras section.

**Planner scenarios to derive:** open a valid seeded booking; verify the Extras lounge tile for eligible JVALUE/JGVALUE; display airport-specific details/content/image fallback; select one or more passengers; show price/discount or complimentary state; confirm the added service is reflected in the booking summary according to the supplied post-booking rules; verify non-eligible fares and preserve AUH/LHR behavior.

**Exploration limitation:** This post-booking flow was not opened because it requires a completed booking and booking reference. No flight was paid for or ticketed. Use an approved seeded PPE booking/PNR for this story; do not create one by submitting payment during general discovery.

## Planner cautions and execution guidance

- Use the configured environment URL from `.env`; do not add the URL to case `test_data` or hard-code it into a generated test.

- Keep `JVALUE`/`JGVALUE` fare eligibility separate from the displayed marketing family name **Value**. Assert the brand mapping only when the test fixture or result exposes the fare brand.

- A fare-comparison benefit and the Extras page banner conflicted in this run: the Business Value fare card listed a lounge-access benefit, while the booking Extras page said the selected Business Value fare did not include lounge access and offered a paid lounge tile. Treat this as a behavior to clarify/retest against the actual fare brand and business rule; do not let either generic label silently override the approved acceptance criteria.

- Distinguish a service tile from an actual SSR selection. The lounge detail page’s per-passenger checkbox is the selection step; verify chosen passenger, amount, discount, complimentary state, and summary before considering the SSR added.

- Never submit payment, accept ticket terms, or press **Pay now** during exploration. The payment page can be inspected without entering card details or completing a booking.

- Use seeded routes/inventory for repeatable tests. Dates, flight schedules, fare inventory, aircraft, prices, seat availability, lounge availability, displayed payment options, and AEM content are dynamic.

## Mixed-passenger control exploration (18 November 2026)

The passenger selector was inspected in a fresh PPE session for Abu Dhabi (AUH) to Mumbai (BOM), Economy. The panel showed separate controls for Adults, Children, Infants, and Infants with Seat. After choosing the destination, Guests and Cabin opened automatically, consistent with the existing search-flow context. One Way could be selected while the mixed passenger summary remained visible. Clicking Continue closed the passenger panel and opened the date calendar.

The following count combinations were reached through the UI; counts are an observation from this session, not a recommendation for production booking data:

| Adults | Children | Infants with Seat | Lap Infants | Total travellers | Occupied seats (Adults + Children + Infants with Seat) | UI observation |

|---:|---:|---:|---:|---:|---:|---|

| 4 | 3 | 2 | 2 | 11 | 9 | At the observed nine occupied-seat limit, passenger increment controls were disabled. |

| 4 | 2 | 1 | 2 | 9 | 7 | After reducing occupied-seat passengers, increment controls became available again. |

| 4 | 2 | 1 | 3 | 10 | 7 | A further lap-infant increment was accepted; its increment control then became disabled. |

This is consistent with the already supplied rules that seat-occupying passengers cannot exceed nine and that each Adult may accompany at most one Infant (including an Infant with Seat). It does **not** establish a maximum total-traveller limit: the observed 10- and 11-traveller states show that total travellers can exceed nine when some are lap infants. Do not describe the lap-infant increment disabling at 4 Adults and 4 total infants as a separate total-passenger cap. For assertions, calculate occupied seats separately from total travellers and consider both infant categories when validating the adult-to-infant association.

The panel was not used to submit a search for these mixed counts. In this fresh session the date picker appeared, but the search did not transition to a results page; therefore this exploration adds no new evidence about multi-passenger inventory, fare-family availability, fare repricing, guest details, seat/SSR purchase, or checkout. The fare-family/cabin observations elsewhere in this file remain the only recorded evidence for those flows. To cover one-way, round-trip, and multi-city end to end with mixed passengers, use PPE inventory or approved fixtures and record the exact passenger split, journey type, cabin/fare brand, and observed stage reached. Stop before payment submission.

### Mixed-passenger planner rules

- Keep `Adults + Children + Infants with Seat` as the occupied-seat total; report lap Infants separately in the total traveller count.

- Do not instruct the browser agent to click a disabled increment. Verify the control is disabled and the displayed count is unchanged.

- When testing the nine-seat boundary, choose data that is valid under the separately supplied adult/infant association rule. If the requirement expects a specific infant mix but does not specify whether the adult accompaniment rule combines lap and seated infants, raise a business clarification rather than assuming.

- Reuse the `FlightSearchPage` route actions/`selectRoute` flow for origin and destination. Destination selection can open Guests and Cabin automatically; avoid a redundant click. The current `PassengerSelectorPage` exposes `open()` and `expectControlDisabled()`; do not invent additional Page Object method names when generating tests. Other actions must map to the current typed executor or be treated as unsupported until implemented.

- No fare-family or booking completion claim may be inferred from changing passenger counts alone. A fare/checkout case requires an actual results and selection path in a controlled PPE session.

---

# Flight search validation, journey types, and results context

**Observation date:** 18 November 2026, PPE `/en-in/` homepage. This section combines live UI observations from this session with the supplied story acceptance criteria. The supplied criteria are authoritative for expected business behavior; live UI behavior is evidence from one session and may vary by session, locale, configuration, or release.

## Search widget observations

- The homepage search widget displayed **Round trip**, **One way**, and **Multi-city** tabs. Round trip was selected by default in the observed fresh tab.

- The visible widget contained **From**, **To**, **Guests and Cabin**, **Travelling when?**, and a **Search** button. Search remained visible while the airport suggestions and date picker were open.

- Clicking **Search** with an incomplete route opened the airport selector for the missing destination rather than displaying an inline validation message. In this session the origin also became prefilled as **Kolkata, CCU**; treat that as session-specific prefill and recheck with a clean browser profile before making it a general rule.

- After selecting **Abu Dhabi, AUH** and **Mumbai, BOM**, clicking **Search** while dates were still missing opened the date picker. The observed picker showed Nov 2026, Dec 2026, and Jan 2027 together; past dates were disabled and some future dates displayed availability-style dots. The meaning of the dots was not confirmed.

- Searching for **Abu Dhabi** returned a selectable airport result with **Zayed International Airport / AUH**. Searching for **Mumbai** returned a selectable result with **Chhatrapati Shivaji Maharaj Airport / BOM**. Airport suggestion labels can differ between the homepage's Google-powered suggestion state and the booking widget's airport result; use the selected airport code and selected value for assertions rather than hard-coding a long airport display name.

- The observed interaction supports the requirement that Search guides the user toward a missing field by opening that control. Full sequential validation through every mandatory field, automatic search after all validations, and the exact order for passenger/promo/journey-rule failures were not verified in this session.

## Journey type behavior observed

| Journey type | Observed widget behavior | Planner guidance |

|---|---|---|

| Round trip | Selected by default. The widget showed one origin, one destination, Guests and Cabin, and a travel-date control. The existing journey context above records outbound and return flight selection. | Assert Round trip is selected initially only where the test starts from a clean/default search form. Require outbound and return dates/flights for a completed round-trip search. |

| One way | Selecting the tab displayed one origin, one destination, one Guests and Cabin control, one date control, and Search; no separate return-date control was shown. | Do not include return date or return-flight selection for a one-way case. The tab switch cleared the route values in this session; retest whether this is intended before asserting that route values must reset. |

| Multi-city | Selecting the tab displayed **Flight 1** and **Flight 2**. Flight 2's origin suggestion list included **Nearby airports** and **New** groups; its destination control was disabled until an origin was selected. **Add Flight** and **Search** controls were visible. A single Guests and Cabin summary appeared below the segments. | Model each segment as its own origin, destination, and date. Verify that the next segment can only select its destination after selecting an origin. Segment-count limits, route continuity, date-order rules, and add/remove behavior were not established by the supplied criteria or this observation; raise a business clarification before generating assertions for them. |

## Passenger, cabin, and promo controls observed

- Opening **Guests and Cabin** showed **Adults (Age 12+)**, **Children (Age 2–11 years)**, **Infants (Under 2 years)**, and **Infants with Seat (Under 2 years)**. The session began with 1 adult and 0 in each other category; **Economy** was selected.

- Each passenger category had decrement/increment controls and an editable-looking count field. Decrement controls at zero were disabled; the Adult decrement was disabled at one adult.

- Increasing Adults to 9 disabled the Adult increment, Child increment, and Infant-with-Seat increment. The non-seat Infant increment remained enabled at 9 adults. This matches the supplied distinction between occupied seats and lap infants in this observed state; the one-infant-per-adult limit itself was not tested by incrementing infants to the boundary.

- Cabin choices **Economy**, **Business**, and **First** appeared as radio choices; Economy was checked initially. The passenger summary updated to **9 Guests, Economy** after the adult count changed.

- The expanded panel also contained **Rewards & Discounts** and a **Promo code** textbox, plus **Continue**. Promo-code validation, discount application, and behavior for an invalid/expired code were not exercised.

## Requirements from the supplied search stories

Treat the following as expected business behavior, not as observations unless explicitly identified above:

1. Search remains visible. Clicking it with missing mandatory data should open the first missing required field and continue guiding the customer until the search criteria pass validation.

2. Flight availability must not be requested until mandatory checks pass. Validate origin and destination, distinct airports, dates for the selected journey type, passenger rules, promo-code rules when a code is supplied, and journey-type rules.

3. Passenger rules: at least one Adult; no more than 9 occupied seats, counting Adults + Children + Infants With Seat; Infants without a seat cannot exceed Adults; one Adult may accompany at most one Infant. A zero-Adult, over-nine occupied-seat, or infant-over-adult request must not proceed to availability.

4. Round trip is the default. Round trip, One way, and Multi-city are supported. Airport search accepts airport code, airport name, or city name; suggestions can include popular destinations and country-configured nearby airports; only active, bookable locations may be selected. Origin and destination must differ.

5. While availability is processing, show a loading state. On success, display flight options with flight number, origin, destination, local departure/arrival times, duration, stops, cabin, fare family, price, and loyalty eligibility. With an empty response, show **No Flights Available**. For a business/service failure, show a service-unavailable message distinct from the empty-results state.

6. Preserve selected criteria until the customer changes them, and support desktop, tablet, and mobile layouts with accessible labels and controls.

## UAT scenarios the planner should derive

- Search with no destination and verify the missing destination control is brought into focus; complete it and verify the next missing required control is opened. Continue until mandatory data is complete.

- Search with valid route/date/passengers and verify loading appears during processing, then available flight options and required itinerary/fare information are displayed.

- Search with a valid route but no inventory and verify the no-flights message; separately simulate a service failure and verify the service-unavailable message. These require controlled PPE fixtures or a supported failure simulation; they were not induced during exploration.

- Search with city name, airport name, and airport code in separate cases; select a matching suggestion and verify the canonical selected airport, including its code.

- Try identical origin and destination; verify the route is rejected before availability. Verify inactive/unbookable airport suggestions cannot be selected, if the environment provides a controlled example.

- Verify journey-specific required dates: both outbound and return for Round trip, one travel date and no return leg for One way, and each configured segment for Multi-city.

- Verify the passenger boundaries at Adult = 1, Adult = 0, occupied seats = 9, and a requested tenth occupied seat; verify Infant count equal to Adult count is permitted and Infant count above Adult count is blocked.

- Verify a valid promo code's business outcome and invalid/expired code behavior only when test data or a controlled fixture provides the expected result. Do not assume a promo code is mandatory because the textbox is present.

## Observation limits and planner cautions

- In this extension session, the widget and validation guidance were explored, but a new availability request was not completed from a clean, fully specified itinerary. Loading duration, no-flight response, service-failure copy, full validation order, and automatic request timing remain requirement-driven and need controlled verification.

- The site retained or supplied some itinerary state while switching forms. Use a clean browser context for tests that assert defaults or persistence, and explicitly set all route/date/passenger fields in positive availability cases.

- Do not use current flight schedules, prices, availability dots, promo responses, or displayed fare names as stable rules. Assert values only when the approved test data or a controlled fixture provides them.

- Avoid injecting technical service failures into shared PPE. Use a mock/stub or approved test-environment switch if available; otherwise report that service-failure coverage is blocked by lack of a safe controllable fixture.

- Keep the booking journey at flight results for these search stories. Do not continue to payment or place a booking unless a separate approved case explicitly requires it; never submit payment during context exploration.

## Existing approved flight-search context (authoritative baseline)

The following rules were supplied as the existing Etihad Flight Search context. Treat them as authoritative business context for planning. Keep the PPE observations above as time-specific UI evidence; do not raise clarifications for rules already defined here. When a live session appears different, record the difference as an observation to retest rather than silently replacing this baseline.

### Airport defaults, suggestions, and route validation

- Origin is pre-populated from the user's geolocation and can be replaced. The live session showed Kolkata, CCU as the initial origin; treat the exact airport as locale/session-dependent.

- Airport search supports airport code, airport name, and city name. Popular destinations can appear immediately when Destination opens. Nearby airports can depend on user country/geolocation, city/airport input, and CMS/business configuration. Google-style location suggestions may appear before bookable airport suggestions.

- Selecting a suggested location displays available airports for that location. Only active/bookable airports are returned; active/inactive status is a backend business rule. Do not request clarification about inactive-airport rules unless explicit inactive test data is provided.

- Origin and Destination cannot be identical or belong to the same city. Domestic routing where both selected airports are in the same country is unsupported in the current booking flow. If Origin changes after Destination was selected, Destination is cleared and must be selected again.

- Guests & Cabin is inaccessible until both Origin and Destination are selected. Selecting Destination opens Guests & Cabin automatically. Promo-code entry is within that popup. **Continue** advances to the date picker; closing the popup without Continue means the date picker must be opened manually. The popup also closes when the user clicks outside it.

### Journey type and itinerary rules

- The supported types are Round Trip, One Way, and Multi City. Round Trip is selected by default; only one type is selected at a time.

- Round Trip requires departure and return dates in the same range-picker interaction. One Way requires only one date. Multi City supports at most six segments.

- On Multi City, Flight 1 Destination receives focus and popular destinations are shown. The current date is selected by default. Selecting the destination opens the date picker; after selecting that date, Flight 2 Origin becomes active. Continue the same sequence for further segments.

- The live session's Multi City view showed the existing route retained in Flight 1 and opened Flight 2 Origin suggestions. Preserve the supplied default flow as the baseline; use a clean browser context to verify first-load defaults.

### Passenger, cabin, calendar, and search rules

- Adults are 12+, default to 1, and cannot be reduced below 1 through the UI. Children are 2–11. Infants are under 2 without a seat; Infants with Seat are under 2 with a dedicated seat.

- Maximum occupied seats is nine: Adults + Children + Infants with Seat. Maximum Children is eight, while the overall nine-seat limit still applies. At least one Adult is required.

- Every Infant and Infant with Seat must be associated with an Adult; each Adult can accompany no more than one Infant. Infant-only bookings are invalid. Non-seat Infants do not count toward the nine occupied seats, but they remain subject to the adult-to-infant rule.

- Economy, Business, and First are available cabins. Economy is selected by default; the choices are radio controls and only one cabin can be selected.

- Round-trip dates are chosen as a date range. In the calendar, displayed prices generally indicate flight availability; absent amounts generally indicate no availability. For Etihad Guest Miles or Loyalty Points searches, prices may not be displayed. Do not infer no availability from an empty price label alone.

- Search remains enabled. The booking widget does not show inline field-validation messages; validation guidance is shown inside the Origin, Destination, Guests & Cabin, or Date Picker component. If required values are missing/invalid, clicking Search opens the relevant incomplete component and must not execute availability search. With valid criteria, Search executes and navigates to the Search Results Page (SRP).

- On SRP, results should show available matching flights. The supplied story adds required result details: flight number, origin, destination, local departure/arrival times, duration, stops, cabin class, fare family, price, and loyalty eligibility. An empty successful response displays **No Flights Available**; a business/technical service failure displays a service-unavailable message. Loading is shown while availability services process the request.

### Planner and Playwright usage

- Reuse the shared `FlightSearchPage` actions for trip type, airport entry/suggestion selection, Guests & Cabin, passenger counts, promo code, dates, and Search. Plan only actions/assertions needed for the case; do not repeat the full booking journey unnecessarily.

- Write business steps using **Origin** and **Destination**. Their observed accessible controls are **Flying from** and **Flying to**. Preserve the segment/flight number for repeated Multi City fields.

- After selecting Destination, assume Guests & Cabin is already open unless the observed current page shows otherwise; do not click the tile again. **Continue** advances to date selection. If the panel was dismissed, open the date control explicitly.

- Use one observable passenger adjustment per step; do not attempt clicks on controls that are disabled. For a scenario requiring Adult = 0, the UI cannot produce it through the decrement control; use an approved test fixture or classify as not UI-automatable rather than inventing a bypass.

- Do not ask clarifications for nearby-airport country configuration, active-airport definition, responsive device scope, or the successful-search-to-SRP outcome; they are predefined here.

- The earlier UAE-locale exploration showed an empty date calendar, while the 18 November 2026 India-locale homepage showed Nov/Dec/Jan calendars with date indicators. Calendar rendering varies by locale/session. Do not interpret an empty calendar as proof of no availability; only plan a date-selection case with supplied valid dates and selectable calendar dates.

- Assert SRP navigation and flight options only to the extent supported by the approved case, test data, and available fixture. Do not invent a fare, schedule, or flight. No-flight and service-failure tests require controlled inventory/service fixtures; do not induce failures against shared PPE.
Confirmed clarification answers and authoritative overrides
Update date: 19 November 2026. The following decisions were supplied for Stories AIT-10, AIT-12, AIT-5, and AIT-6. They are authoritative business context and override any earlier generic rule or observation in this file that conflicts with them. Keep unanswered clarification items open; do not infer answers.
AIT-10 — Search validation sequence and passenger controls
Fixed search-guidance sequence
When Search is submitted with incomplete mandatory search data, guide the customer in this fixed progression:
1. Origin: It is usually prefilled as Kolkata (CCU). If an Origin is already populated, do not reopen it merely because another field is missing. Open Origin only if it is actually missing or the case explicitly tests Origin.
2. Destination: Destination is mandatory. If it is blank, this is the first missing control to open when Origin is already populated.
3. Guests and Cabin: After a destination is selected, the Guests and Cabin panel opens automatically. Its default state is Economy and 1 Adult. Do not click the panel again when it is already open or already selected.
4. Travel dates: Dates are mandatory. One Way requires one date. Round Trip requires outbound and return dates selected together in the calendar. If only one Round Trip date is selected and Search is pressed, reopen the calendar so the customer can select both dates.
The observed missing-field progression is therefore: populated Origin is skipped → missing Destination → Guests and Cabin opens after destination selection → Travel dates. Do not substitute a generic Airports → Dates → Passengers → Promo sequence.

Promo code is optional. Do not include it in the mandatory-field sequence or assert promo validation unless the case supplies a promo code and expected behavior.
Passenger validation
Prevent invalid passenger counts through the passenger controls themselves:
- Keep at least one Adult. The Adult decrement control is disabled at 1; the UI cannot set Adult to 0.
- Disable increment controls that would exceed the maximum of 9 occupied seats. Occupied seats are Adults + Children + Infants with Seat.
- Apply the one-Infant-per-Adult rule to the combined count of lap Infants and Infants with Seat.
- Do not expect an inline passenger-validation message or a Search-time passenger-validation message/guidance.
- UAT should verify the relevant increment/decrement control is disabled and the count cannot move into an invalid state. Do not try to create an invalid count by submitting Search, using a deep link, or bypassing the UI unless a separate approved fixture explicitly requires that path.
When the destination is selected, verify that the Guests and Cabin panel is already open and initially shows Economy and 1 Adult when the test starts from the default state.
AIT-12 — Next Day Departure grouping and heading
- Show a separate Next Day Departure section for each flight leg that has eligible flights. The section contains that leg's next-day departures in the stated midnight-to-3:00 AM local departure-time window.
- When a section is present, verify its date-specific heading, for example “Next day departure on 03, Dec”, against the relevant next-day date. Do not require or assert a heading when no Next Day Departure section is present.
- Keep selected-date flights separate from next-day flights and validate each leg independently.
- The exact treatment of a flight departing at exactly 00:00 remains unresolved in the answers supplied here. Do not assert that 00:00 is included or excluded until that clarification is answered. The upper boundary is before 03:00; a 03:00 departure is outside the stated window.
- The answer establishes a separate section per leg. It does not explicitly define whether one leg with eligible flights on multiple next-day dates gets one section or multiple date-specific sections. Do not assert that detail without an additional business decision.
- Four AIT-12 clarifications were reported, but an answer to every item was not provided here. Preserve any other unanswered item as unresolved.
AIT-5 — Lounge airport selection and discount display
- Offer lounge access for the departure airport of each flight segment only; do not offer an arrival-airport lounge under this rule.
- For a connecting itinerary, apply the departure-airport rule to every leg: each leg may have lounge access for that leg's departure airport, subject to the live UI and eligibility.
- Display the applicable discount percentage on the Lounge tile on the Extras page.
- Do not invent the discount formula, the price basis, or whether the discount applies per passenger, booking, or segment; those details were not resolved by the supplied answers.
- Six AIT-5 clarifications were reported, but only the departure-airport and discount-display answers were supplied here. Keep the other unanswered items unresolved.
AIT-6 — Airport suggestions, same-city input, and passenger boundaries
Nearby airports and location suggestions
- Determine nearby-airport recommendations from the input city/country. Do not use browser geolocation or site locale as the trigger unless a separate requirement says so.
- In the supplied screenshot, Origin is Kolkata (CCU), Destination contains the typed text “kolkata”, and a “Suggested locations — Powered by Google” panel appears with location suggestions. Use this as the expected suggestion-panel state when the matching same-city text is typed.
- The screenshot confirms that the suggestions panel is displayed; it does not by itself prove that selecting the same city/airport is accepted or what later route-validation message appears. Do not invent that outcome.
- Hide inactive airports from airport suggestions entirely; do not show them as disabled choices.
- Show dynamic airport suggestions from a minimum of 1 typed character. No maximum character limit or response-time/performance SLA was supplied.
Infant and passenger-count rules
- Each Adult may accompany at most one Infant when combining lap Infants and Infants with Seat. Validate the combined infant count against the Adult count.
- Passenger controls prevent invalid counts. Adult cannot be reduced below 1; disabled controls are the expected validation behavior.
- Do not expect inline messages or Search-time validation guidance for invalid passenger counts. Verify control-disabled state and unchanged count instead.
- For the nine-seat limit, calculate occupied seats as Adults + Children + Infants with Seat. Lap Infants are excluded from occupied seats but included in the combined infant-per-Adult rule.
Planner output and unresolved-answer handling
- Keep page validations on the page where they occur and split each action and assertion into its own simple step.
- Use the shortest valid journey to reach the target page. Do not add search-time passenger-error steps when the invalid state cannot be created through the controls.
- Use current test data and itinerary values. Do not carry route, airport, fare, or lounge assumptions from one story into another.
- Clarifications with no supplied answer remain open business questions. Do not silently convert an unanswered clarification into a test expectation.