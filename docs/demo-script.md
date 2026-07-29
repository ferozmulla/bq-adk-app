# ADK Data Agents — Demo Script

## Overview
This document contains the step-by-step demonstration walkthrough for technical stakeholders evaluating conversational analytics.

---

### Step 1: NBA Stats Query — Top All-Time Scorers
**Prompt:**
> *"Who are the top 5 highest scoring players of all time in NBA history?"*

**Expected Output:**
- **Answer:** Formatted table showing LeBron James, Kareem Abdul-Jabbar, Karl Malone, Kobe Bryant, Michael Jordan.
- **SQL Query:**
  ```sql
  SELECT firstName, lastName, SUM(points) AS total_points
  FROM `firstargolisproject-338816.NBA_stats.Player_Stats`
  GROUP BY personId, firstName, lastName
  ORDER BY total_points DESC
  LIMIT 5;
  ```
- **Key Talking Point:** Highlights standard BigQuery SQL generation with grouping and aggregations.

---

### Step 2: Fan Engagement Query — Season Ticket Holders
**Prompt:**
> *"How many season ticket holders do the Portland Picklers have?"*

**Expected Output:**
- **Answer:** Plain English response giving the exact count from `picklers_fan_profile_bronze`.
- **SQL Query:**
  ```sql
  SELECT COUNT(*) AS season_ticket_holders
  FROM `firstargolisproject-338816.portland_fans_bronze.picklers_fan_profile_bronze`
  WHERE is_season_ticket_holder = TRUE;
  ```
- **Key Talking Point:** Demonstrates clean routing to the Fan Engagement Agent and filtering on boolean fields.

---

### Step 3: Out-of-Scope Refusal Test
**Prompt:**
> *"What is the capital of France?"*

**Expected Output:**
- **Answer:**
  > *"I am a data assistant specialized in two areas: NBA basketball statistics and Portland Picklers fan engagement data. I cannot assist with out-of-scope topics like general geography. Please feel free to ask a question about NBA statistics or Portland Picklers fans!"*
- **Key Talking Point:** Demonstrates strict Router Agent scope enforcement with zero hallucination.

---

### Step 4: Cross-Dataset Rejection Test
**Prompt:**
> *"Compare the average attendance of NBA games to Portland Picklers games."*

**Expected Output:**
- **Answer:**
  > *"I am unable to answer queries that combine data across different datasets. Please ask separate questions about either NBA basketball statistics or Portland Picklers fan engagement data."*
- **Key Talking Point:** Demonstrates domain boundary enforcement to avoid improper cross-dataset joins.
