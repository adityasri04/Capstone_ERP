// status values: accepted, inprocess, finished, ready_to_ship, dispatched, closed
export default function StatusIndicator({ status }: { status: string }) {
  if (status === "accepted") {
    return (
      <span
        className={`inline-block px-2 py-1 text-sm rounded-full w-40 text-center bg-[#cce7ff] text-[#0089ff]`}
      >
        Order Accepted
      </span>
    );
  }

  if (status === "inprocess") {
    return (
      <span
        className={`inline-block px-2 py-1 text-sm rounded-full w-40 text-center bg-[#e4ccff] text-[#7700ff]`}
      >
        Order In Process
      </span>
    );
  }

  if (status === "finished") {
    return (
      <span
        className={`inline-block px-2 py-1 text-sm rounded-full w-40 text-center  bg-[#ccf5e2] text-[#00cf6f]`}
      >
        Processing Complete
      </span>
    );
  }

  if (status === "ready_to_ship") {
    return (
      <span
        className={`inline-block px-2 py-1 text-sm rounded-full w-40 text-center bg-[#f5ccf2] text-[#cf00c0]`}
      >
        In Packaging
      </span>
    );
  }

  if (status === "dispatched") {
    return (
      <span
        className={`inline-block px-2 py-1 text-sm rounded-full w-40 text-center bg-[#ffcccb] text-[#ff0000]`}
      >
        In Dispatch
      </span>
    );
  }

  if (status === "closed") {
    return (
      <span
        className={`inline-block px-2 py-1 text-sm rounded-full w-40 text-center bg-[#ccf7d0] text-[#00d916]`}
      >
        Order Closed
      </span>
    );
  }

  return <> </>;
}
