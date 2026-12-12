#include <iostream>
#include <vector>
#include <string>
#include <algorithm>
#include <climits>

using namespace std;

struct Candidate {
    string name;
    int votes = 0;
    bool eliminated = false;
};

int findCandidateIndex(vector<Candidate>& candidates, string name) {
    for (int i = 0; i < candidates.size(); i++) {
        if (candidates[i].name == name)
            return i;
    }
    return -1;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int numCandidates, numVoters;

    cin >> numCandidates;
    cin >> numVoters;

    vector<Candidate> candidates(numCandidates);

    for (int i = 0; i < numCandidates; i++)
        cin >> candidates[i].name;

    vector<vector<int>> ballots(numVoters, vector<int>(numCandidates));

    for (int i = 0; i < numVoters; i++) {
        for (int j = 0; j < numCandidates; j++) {
            string pref;
            cin >> pref;
            ballots[i][j] = findCandidateIndex(candidates, pref);
        }
    }

    int round = 1;

    while (true) {

        cout << "\n====================\n";
        cout << "ROUND " << round++ << endl;
        cout << "====================\n";

        // reset votes
        for (auto &c : candidates)
            c.votes = 0;

        // track which candidate owns each ballot
        vector<int> ballotOwner(numVoters);

        // count votes
        for (int i = 0; i < numVoters; i++) {

            for (int j = 0; j < numCandidates; j++) {

                int idx = ballots[i][j];

                if (!candidates[idx].eliminated) {

                    candidates[idx].votes++;
                    ballotOwner[i] = idx;

                    break;
                }
            }
        }

        cout << "\nVote Count:\n";

        for (auto &c : candidates)
            if (!c.eliminated)
                cout << c.name << " : " << c.votes << endl;

        // majority check
        for (auto &c : candidates) {

            if (!c.eliminated && c.votes > numVoters / 2) {

                cout << "\nWinner is: " << c.name << endl;
                return 0;
            }
        }

        // find minimum votes
        int minVotes = INT_MAX;

        for (auto &c : candidates)
            if (!c.eliminated)
                minVotes = min(minVotes, c.votes);

        // collect lowest candidates
        vector<int> lowest;

        for (int i = 0; i < numCandidates; i++)
            if (!candidates[i].eliminated && candidates[i].votes == minVotes)
                lowest.push_back(i);

        // count active candidates
        int activeCount = 0;

        for (auto &c : candidates)
            if (!c.eliminated)
                activeCount++;

        // complete tie
        if (lowest.size() == activeCount) {

            cout << "\nTie between candidates:\n";

            for (int idx : lowest)
                cout << candidates[idx].name << endl;

            return 0;
        }

        int eliminateIndex = lowest[0];
        // -----------------------------
        // TIE BREAK (All ballots: highest-ranked candidate among tied set)
        // -----------------------------
        if (lowest.size() > 1) {
            cout << "\nTIE BETWEEN: ";
            for (int idx : lowest)
                cout << candidates[idx].name << " ";
            cout << endl;

            vector<int> tied = lowest;
            int pass = 1;

            while (tied.size() > 1) {
                vector<int> support(numCandidates, 0);
                vector<bool> isTied(numCandidates, false);
                for (int cand : tied)
                    isTied[cand] = true;

                for (int i = 0; i < numVoters; i++) {
                    for (int rank = 0; rank < numCandidates; rank++) {
                        int cand = ballots[i][rank];
                        if (cand >= 0 &&
                            !candidates[cand].eliminated &&
                            isTied[cand]) {
                            support[cand]++;
                            break;
                        }
                    }
                }

                cout << "\nTIEBREAK PREF " << (pass + 1) << endl;
                for (int cand : tied) {
                    cout << candidates[cand].name << " : " << support[cand] << endl;
                }

                int minSupport = INT_MAX;
                for (int cand : tied)
                    minSupport = min(minSupport, support[cand]);

                vector<int> nextTied;
                for (int cand : tied)
                    if (support[cand] == minSupport)
                        nextTied.push_back(cand);

                if (nextTied.size() == 1 || nextTied.size() == tied.size()) {
                    tied = nextTied;
                    break;
                }

                tied = nextTied;
                pass++;
            }

            eliminateIndex = tied.back();
        }

        // -----------------------------
        // REDISTRIBUTION VISUALIZATION
        // -----------------------------

        cout << "\nREDISTRIBUTION FROM "
             << candidates[eliminateIndex].name
             << endl;

        vector<int> redistribution(numCandidates, 0);
        int affectedBallots = 0;

        for (int i = 0; i < numVoters; i++) {

            if (ballotOwner[i] == eliminateIndex) {

                affectedBallots++;

                for (int j = 0; j < numCandidates; j++) {

                    int pref = ballots[i][j];

                    if (!candidates[pref].eliminated && pref != eliminateIndex) {

                        redistribution[pref]++;
                        break;
                    }
                }
            }
        }

        cout << "BALLOTS: " << affectedBallots << endl;

        for (int i = 0; i < numCandidates; i++) {

            if (redistribution[i] > 0) {

                cout << candidates[i].name
                     << " : "
                     << redistribution[i]
                     << endl;
            }
        }

        // eliminate candidate
        candidates[eliminateIndex].eliminated = true;

        cout << "\nEliminated: "
             << candidates[eliminateIndex].name << endl;
    }

    return 0;
}