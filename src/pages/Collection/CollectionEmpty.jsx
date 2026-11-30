import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

function CollectionEmpty({ title, description, Icon: CollectionIcon }) {
  const Icon = CollectionIcon;
  return (
    <section className="collection-empty" aria-label={title}>
      <span className="collection-empty__icon"><Icon size={27} aria-hidden="true" /></span>
      <h2>{title}</h2>
      <p>{description}</p>
      <Link to="/movies" className="collection-button collection-button--primary">
        Browse movies <ArrowRight size={17} aria-hidden="true" />
      </Link>
    </section>
  );
}

export default CollectionEmpty;
