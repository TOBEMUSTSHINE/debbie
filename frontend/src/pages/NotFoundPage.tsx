import { Link } from "react-router-dom";
import { ContainedButton } from "../shared/ui/index";

export function NotFoundPage() {
  return (
    <div className="container py-32 text-center space-y-6">
      <h1 className="text-900 font-bold font-['Integral_CF',_sans-serif]">404</h1>
      <p className="text-neutral-600 text-600">
        That page isn't part of the portfolio.
      </p>
      <div className="flex justify-center gap-4">
        <Link to="/">
          <ContainedButton type="button" extraClasses="px-8 py-4 font-medium">
            Home
          </ContainedButton>
        </Link>
        <Link to="/work" className="px-8 py-4 font-medium text-neutral-900 underline">
          Work
        </Link>
      </div>
    </div>
  );
}
