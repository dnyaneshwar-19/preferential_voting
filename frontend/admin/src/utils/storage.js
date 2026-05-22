export const getElections = () => {
  const data = localStorage.getItem("elections");
  return data ? JSON.parse(data) : [];
};

export const saveElection = (election) => {
  const existing = getElections();
  localStorage.setItem("elections", JSON.stringify([...existing, election]));
};
