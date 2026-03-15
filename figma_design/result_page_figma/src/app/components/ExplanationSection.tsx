import * as Collapsible from '@radix-ui/react-collapsible';
import { ChevronDown, CheckCircle2, RotateCcw, UserX, Trophy } from 'lucide-react';
import { useState } from 'react';

export function ExplanationSection() {
  const [open, setOpen] = useState(false);

  return (
    <Collapsible.Root open={open} onOpenChange={setOpen}>
      <div className="bg-white rounded-2xl shadow-md border border-gray-200 overflow-hidden">
        <Collapsible.Trigger className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
          <h3 className="text-lg font-bold text-gray-900">
            How the Winner Was Determined
          </h3>
          <ChevronDown 
            className={`w-5 h-5 text-gray-600 transition-transform ${
              open ? 'rotate-180' : ''
            }`}
          />
        </Collapsible.Trigger>
        
        <Collapsible.Content>
          <div className="px-6 pb-6 pt-2">
            <div className="space-y-4">
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-1">
                    1. Votes Counted
                  </h4>
                  <p className="text-sm text-gray-600">
                    All first-preference votes are counted. If a candidate has more than 50% of votes, they win immediately.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0 w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                  <UserX className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-1">
                    2. Lowest Candidate Eliminated
                  </h4>
                  <p className="text-sm text-gray-600">
                    If no candidate has a majority, the candidate with the fewest votes is eliminated. In case of a tie, second preferences are used as a tiebreaker.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0 w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                  <RotateCcw className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-1">
                    3. Votes Redistributed
                  </h4>
                  <p className="text-sm text-gray-600">
                    The eliminated candidate's ballots are transferred to each voter's next preferred candidate who is still in the race.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0 w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                  <Trophy className="w-5 h-5 text-yellow-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-1">
                    4. Process Repeats Until Majority
                  </h4>
                  <p className="text-sm text-gray-600">
                    Steps 1-3 repeat in subsequent rounds until one candidate achieves more than 50% of the remaining votes.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Collapsible.Content>
      </div>
    </Collapsible.Root>
  );
}
