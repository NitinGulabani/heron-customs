import { AuthHeaderProps } from "./type";
const AuthHeader: React.FC<AuthHeaderProps> = ({ title, description }) => {
    return (
        <>
            <header className="space-y-3">
                <h1 className="text-3xl font-bold text-primary">{title}</h1>
                <p className="text-gray text-base">{description}</p>
            </header>
        </>
    );
};

export default AuthHeader;
