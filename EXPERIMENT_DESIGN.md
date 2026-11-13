
# Experiment Design

## Project Title
Comparing Last-Write-Wins and Field-Level Merge Synchronisation for Disaster Shelter Reports

## 1. Experiment Objective

The objective is to compare two synchronisation approaches:

1. Last-Write-Wins (LWW)
2. Field-Level Merge

The experiments will investigate how both approaches handle concurrent updates, conflicting changes, offline clients and reconnection.

Both algorithms will receive the same initial shelter data and the same update scenarios.

## 2. Initial Shelter Record

The experiments will use a controlled shelter record based on the FEMA dataset.

Example initial state:

| Field | Initial Value |
|---|---:|
| Shelter ID | 368579 |
| Shelter Name | Cibecue Elementary School |
| Occupied Population | 50 |
| Available Food | 200 |
| Available Water | 300 |

The numerical resource values are synthetic experimental values, not actual FEMA measurements.

## 3. Simulated Clients

Two clients will be used initially:

- Client A
- Client B

Each client can update shelter information independently.

Updates will contain:

- Shelter ID
- Client ID
- Changed fields
- Client update timestamp
- Server received timestamp

## 4. Synchronisation Algorithms

### 4.1 Last-Write-Wins (LWW)

The LWW algorithm resolves competing updates using their timestamps.

When two updates modify the same field, the update with the later timestamp wins.

For this experiment, the rule will be applied consistently at the shelter-report level: the latest report update replaces the previous report state.

### 4.2 Field-Level Merge

The field-level merge algorithm compares individual changed fields.

If two clients modify different fields, both changes should be preserved.

If two clients modify the same field, a documented conflict-resolution rule will determine the winning value.

The initial conflict rule will use the latest client update timestamp, with a deterministic tie-break rule for equal timestamps.

## 5. Network Conditions

Three network profiles will be tested.

### Profile A: Stable Connectivity

Both clients can submit updates without simulated disconnection.

### Profile B: Intermittent Connectivity

Clients experience temporary communication interruptions. Updates are submitted after connectivity returns.

### Profile C: Offline and Reconnection

A client makes changes while offline. Its queued updates are submitted when it reconnects.

The prototype will simulate these conditions. This does not claim to reproduce a real mobile network.

## 6. Experimental Scenarios

### Scenario 1: Independent Field Updates

Initial state:

- Occupied population: 50
- Available food: 200
- Available water: 300

Client A:
- Occupied population changes to 65.

Client B:
- Available food changes to 150.

Expected field-level merge:
- Occupied population: 65
- Available food: 150
- Available water: 300

Purpose: Test whether independent field changes are preserved.

### Scenario 2: Same-Field Conflict

Initial state:

- Occupied population: 50

Client A:
- Occupied population changes to 65 at 10:05.

Client B:
- Occupied population changes to 80 at 10:07.

Expected result:
- The later timestamp wins under both algorithms.

Purpose: Test conflict resolution when clients modify the same field.

### Scenario 3: Offline Update and Reconnection

Initial state:

- Available water: 300
- Available food: 200

Client A goes offline and changes available water to 250.

While Client A is offline, Client B changes available food to 175.

Client A reconnects and submits its queued update.

Expected field-level merge:
- Available water: 250
- Available food: 175

Purpose: Test whether offline changes can be synchronised without unnecessarily overwriting independent changes.

### Scenario 4: Multiple Updates to the Same Field

Initial state:

- Occupied population: 50

Client A submits:
- 60 at 10:05.
- 70 at 10:10.

Client B submits:
- 85 at 10:08.

Expected final value under timestamp-based conflict resolution:
- Occupied population: 70.

Purpose: Test multiple competing updates and timestamp ordering.

### Scenario 5: Equal Timestamp Conflict

Initial state:

- Available food: 200

Client A submits:
- Available food: 150 at 10:10.

Client B submits:
- Available food: 175 at 10:10.

Expected result:
- A deterministic tie-break rule must select one value consistently.

Purpose: Test whether the algorithms handle equal timestamps reproducibly.

## 7. Evaluation Metrics

The following metrics will be collected:

### Final-State Accuracy
Compare the actual final shelter state with the expected ground-truth state.

### Data Loss
Count intended field updates that are missing from the final state.

### Synchronisation Latency
Measure the elapsed time between an update becoming eligible for synchronisation and its successful application.

### Conflict Resolution
Record the number of conflicts and whether each was resolved according to the defined algorithm.

## 8. Experimental Fairness

To ensure a fair comparison:

- Both algorithms will use the same initial shelter records.
- Both algorithms will receive identical update scenarios.
- Both algorithms will use the same network profiles.
- Expected outcomes will be defined before running experiments.
- Results will be recorded separately for each algorithm.
- Multiple repetitions will be used where appropriate.

## 9. Scope and Limitations

- FEMA data provides baseline shelter records.
- Synthetic updates will be used to create controlled conflicts.
- Simulated network conditions will be used rather than claiming real-world network testing.
- Client timestamps may be affected by clock skew; this will be considered in the experiment design.
- The prototype is a research implementation, not a production emergency-response system.

## 10. Expected Deliverables

1. Working LWW synchronisation implementation.
2. Working field-level merge implementation.
3. Controlled update-generation mechanism.
4. Three simulated network profiles.
5. Ground-truth experimental results.
6. Comparison of accuracy, data loss, conflict handling and latency.
7. Reproducible experiment results and documentation.
