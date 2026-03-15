import { useEffect, useState } from "react";

export default function AdminDashboard() {
  const [election, setElection] = useState(null);

  useEffect(() => {
    fetch("http://localhost:5000/election/latest")
      .then((res) => res.json())
      .then((data) => setElection(data));
  }, []);

  const runElection = async () => {
    const res = await fetch(
      `http://localhost:5000/election/run/${election._id}`,
      { method: "POST" },
    );

    const data = await res.json();

    alert("Election calculated");
  };

  return (
    <div>
      <h1>Admin Dashboard</h1>

      {election && (
        <>
          <h2>{election.title}</h2>

          <button onClick={runElection}>Calculate Result</button>
        </>
      )}
    </div>
  );
}
