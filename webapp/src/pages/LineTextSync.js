import { useEffect, useState } from "react";
import useAsync from "../hooks/useAsync";
import DataService from "../services/DataService";

export default function LineTextSync() {

    const [profile, setProfile] = useState({
        userId: '626TxfBwFOSO53zVqYEg'
    });
    
    const [text, setText] = useState("");

    const readUserText = () => {

        console.log('reading text');

        return new Promise((resolve, _) => {

            const dataservice = new DataService()
            dataservice.readUserText(profile)
            .then(t => {
                console.log(t);
                setText(JSON.stringify(t))
            })            
        })
    }

    const { execute, status, value, error } = useAsync(readUserText, false);


    useEffect(() => {
        execute()
    }, [execute]);



    return (<>{text}</>)
}