import { useState,useEffect } from "react";
import { useParams } from "react-router-dom";

import RoundCard from "../components/RoundCard";
import WinnerCard from "../components/WinnerCard";

export default function ResultPage(){

  const {id} = useParams();

  const [result,setResult] = useState(null);
  const [mode,setMode] = useState("initial");
  const [visibleRounds,setVisibleRounds] = useState(0);

  useEffect(()=>{

    fetch(`http://localhost:5000/election/run/${id}`)
      .then(res=>res.json())
      .then(data=>setResult(data));

  },[id]);

  if(!result) return <p>Loading...</p>;

  return(

    <div className="max-w-4xl mx-auto p-6">

      {mode==="initial" && (

        <div className="text-center">

          <button
            onClick={()=>setMode("winner")}
            className="mr-4"
          >
            Show Winner
          </button>

          <button
            onClick={()=>{
              setMode("roundwise");
              setVisibleRounds(1);
            }}
          >
            See Round-Wise Decision
          </button>

        </div>

      )}

      {mode==="roundwise" && (

        <>
          {result.rounds.slice(0,visibleRounds).map(r=>(
            <RoundCard key={r.round} round={r}/>
          ))}

          {visibleRounds < result.rounds.length && (

            <button
              onClick={()=>setVisibleRounds(visibleRounds+1)}
            >
              Next Round →
            </button>

          )}

          {visibleRounds >= result.rounds.length && (

            <WinnerCard
              winner={result.rounds[result.rounds.length-1].winner}
              votes={result.rounds[result.rounds.length-1].votes[
                result.rounds[result.rounds.length-1].winner
              ]}
              round={result.rounds.length}
              onClose={()=>setMode("initial")}
            />

          )}

        </>

      )}

      {mode==="winner" && (

        <WinnerCard
          winner={result.rounds[result.rounds.length-1].winner}
          votes={result.rounds[result.rounds.length-1].votes[
            result.rounds[result.rounds.length-1].winner
          ]}
          round={result.rounds.length}
          onClose={()=>setMode("initial")}
        />

      )}

    </div>

  );

}