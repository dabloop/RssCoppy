import { 
    useEffect, 
    useState 
} from "react";
import { Routes, Route } from 'react-router-dom';

import {
    Box,
    TextField,
    Button,
    Grid,
    LinearProgress,
    ToggleButton,
    ToggleButtonGroup,
    Divider,
    List,
    ListItemButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    InputAdornment,
    IconButton,
    Popover
} from "@mui/material"

import { DesignedCard } from "../../UI/DesignedCard";
import PrimarySearchAppBar from "../../UI/TopBar";
import ConfirmModal from "../../UI/ConfirmModal";

import Sidebar from "../../UI/Sidebar"
import Navbar from "../../UI/Navbar";

import useAxiosPrivate from "../../../hooks/useAxiosPrivate";
import useAuth from '../../../hooks/useAuth';

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEyeDropper, faHashtag } from "@fortawesome/free-solid-svg-icons";
import { HexColorPicker } from "react-colorful";
import InputModal from "../../UI/InputModal";

export default function Feeds() {


    const axiosPrivate = useAxiosPrivate();
    const { auth, setAuth } = useAuth();


    const [url, setUrl] = useState("");
    const [selectedFeed , setSelectedFeed ] = useState("");

    const [feeds, setFeeds] = useState([]);
    const [sites, setSites] = useState([]);

    const [posts, setPosts] = useState([]);
    const [filteredPosts, setFilteredPosts] = useState([]);

    const [modals, setModals] = useState({
        createFeed: false,
        deleteFeed: false,
        addSite: false,
        deleteSite: false,
        logOut: false,
        addWebhook: false,
    });

    const [searchKeywords, setSearchKeywords] = useState("");

    const [loadingFeeds, setLoadingFeeds] = useState(true);

    const [newFeedName, setNewFeedName ] = useState("");
    const [newFeedDescription, setNewFeedDescription ] = useState("");
    const [newFeedColor, setNewFeedColor ] = useState("#7a8aff");

    const [colorPickerAnchor, setColorPickerAnchor] = useState(null);
    const [nameError, setNameError] = useState(false);
    const [colorError, setColorError] = useState(false);
    const [feedToDelete, setFeedToDelete ] = useState("");
    const [siteToDelete, setSiteToDelete ] = useState("");
    
    const [newSiteFeed, setNewSiteFeed] = useState("");
    const [newSiteURL, setNewSiteURL] = useState("");

    const [newWebhookURL, setNewWebhookURL] = useState("");
    const [newWebhookFeed, setNewWebhookFeed] = useState("");


    const handleOpenColorPicker = (event) => {
        setColorPickerAnchor({ mouseX: event.clientX, mouseY: event.clientY });
    };

    const handleCloseColorPicker = () => {
        setColorPickerAnchor(null);
    };

    const handleColorChange = (newColor) => {
        setNewFeedColor(newColor);
    };
    
    const selectFeed = async (feed) => {
        setSelectedFeed(feed._id);
        setLoadingFeeds(true);
        try {
            const sitesRes = await axiosPrivate.get(`/sites/${feed._id}`);
            const sites = sitesRes.data.sites;
            setSites(sites);

            const allPosts = [];
            for(const site of sites) {
                const postsRes = await axiosPrivate.get(`/posts/${site._id}`);
                allPosts.push(...postsRes.data.posts);
            }

            const webhooksRes = await axiosPrivate.get(`/webhooks/${feed._id}`);
            console.log("webhooks", webhooksRes.data.userWebhooks);
            setPosts(allPosts);
            
            console.log("posts", posts)
        } catch(err) {
            console.error(err);
        } finally {
            setLoadingFeeds(false);
        }
    }

    const openModal = (name) => setModals(prev => ({ ...prev, [name]: true }));
    const closeModal = (name) => setModals(prev => ({ ...prev, [name]: false }));

    const getFeeds = async () => {
        setLoadingFeeds(true)
        try {
            const response = await axiosPrivate.get('/feeds');
            setFeeds(response.data.userFeeds)
            console.log(response.data.userFeeds);
        } catch (err) {
            console.log(err)
        } finally {
            setLoadingFeeds(false)
            console.log(loadingFeeds)
        }
    }
    useEffect(() => {

        getFeeds();
    }, []);

    const onOpenCreateFeed = () => {
        openModal("createFeed");
    }

    const handleCreateFeed = async () => {
        setNameError(!newFeedName);
        setColorError(!newFeedColor || newFeedColor.length !== 7);
        
        if(!newFeedName || !newFeedColor || newFeedColor.length !== 7) return;

        try { 
            const response = await axiosPrivate.post('/feeds',
                {
                    name: newFeedName, 
                    description: newFeedDescription, 
                    color: newFeedColor
                }
            );

            await getFeeds();

            setNewFeedName('');
            setNewFeedName('');
            setNewFeedColor("#7a8aff");
            closeModal("createFeed");
            
        } catch (err) {
            console.log(err)
        }
    }

    const deleteFeed = async (feedId) => {
        try {
            await axiosPrivate.delete(`/feeds/${feedId}`);
            setFeeds(prev => prev.filter(f => f._id !== feedId));
            if(selectedFeed === feedId) {
                setSelectedFeed('');
                setPosts([]);
            }
        } catch(err) {
            console.error(err);
        }
    }

    const addSite = async (url, feedId) => {
        try {
            const response = await axiosPrivate.post(`/sites`,
                {
                    url,
                    feedId, 
                }
            );

            await selectFeed({ _id: feedId });
            await getFeeds();
        } catch (err) {
            console.log(err.message);
        }
    }

    const deleteSite = async (siteId, feedId) => {
        try {
            const response = await axiosPrivate.delete(`/sites/${feedId}/${siteId}`);

            await selectFeed({ _id: feedId });
            await getFeeds();
            
        } catch (err) {
            console.log(err.message);
        }
    }

    const addWebhook = async (webhookURL, feedId) => {
        try {
            const response = await axiosPrivate.post(`/webhooks`,
                {
                    url: webhookURL,
                    feedId, 
                }
            );
            await selectFeed({ _id: feedId });
            await getFeeds();
        } catch (err) {
            console.log(err.message);
        }
    }

    const handleLogOut = async () => {
        try {
            const response = await axiosPrivate.post(`/auth/logout`);
            setAuth({});
        } catch (err) {
            console.log("err", err)
        }
    }

    useEffect(() => {
        if(!searchKeywords) {
            setFilteredPosts(posts);
            return;
        }

        const newPosts = searchKeywords
            ? posts.filter(post => post.title.toLowerCase().includes(searchKeywords.toLowerCase()))
            : posts;

        setFilteredPosts(newPosts);
    }, [searchKeywords, posts]);


    const [activeTab, setActiveTab] = useState("Feeds");

    const switchTab = (tab) => {
        setActiveTab(tab);
    }

    return (
        <div style={{ 
            display: 'flex', 
            height: '100vh',
            overflow: 'hidden'
        }}>            
            <Navbar openModal={openModal} switchTab={switchTab} activeTab={activeTab}/>

            
            {activeTab === "Feeds" && 
                <Sidebar
                    setUrl={setUrl}
                    feeds={feeds}
                    url={url}
                    sites={sites}
                    selectedFeed={selectedFeed}
                    setSelectedFeed={setSelectedFeed}
                    selectFeed={selectFeed}
                    onOpenCreateFeed={onOpenCreateFeed}
                    onDeleteFeed={(feed) => {
                        setFeedToDelete(feed);
                        openModal("deleteFeed");
                    }}
                    onSiteAddition={(feedId) => {
                        setNewSiteFeed(feedId);
                        openModal("addSite");
                    }}
                    onDeleteSite={(siteId) => {
                        setSiteToDelete(siteId)
                        openModal("deleteSite");
                    }}
                    onWebhookAddition={(feedId) => {
                        setNewWebhookFeed(feedId);
                        openModal("addWebhook");
                    }}
                    loading={loadingFeeds}
                />
            }


            <div style={{ padding: "30px", flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>      
                <ConfirmModal 
                    view={modals.logOut} 
                    title={"Log out"}
                    description={"Are you sure you want to logout"}
                    onCancel={() => {closeModal("logOut")}}
                    onConfirm={() => {
                        handleLogOut();
                        closeModal("logOut");
                    }}
                />
                <ConfirmModal 
                    view={modals.deleteFeed} 
                    title={"Delete Feed"}
                    description={"Are you sure you want to delete this feed? this action cannot be undone"}
                    onCancel={() => {closeModal("deleteFeed")}}
                    onConfirm={() => {
                        deleteFeed(feedToDelete);
                        closeModal("deleteFeed");
                        setFeedToDelete('');
                    }}
                />
                <ConfirmModal 
                    view={modals.deleteSite} 
                    title={"Delete Site"}
                    description={"Are you sure you want to delete this site? this action cannot be undone"}
                    onCancel={() => {closeModal("deleteSite")}}
                    onConfirm={() => {
                        deleteSite(siteToDelete, selectedFeed);
                        closeModal("deleteSite");
                        setSiteToDelete('');
                    }}
                />
                <InputModal 
                    view={modals.addSite} 
                    title={"Add Site"}
                    onCancel={() => {closeModal("addSite")}}
                    onConfirm={() => {
                        addSite(newSiteURL, newSiteFeed);
                        closeModal("addSite");
                        setNewSiteFeed('');
                    }}
                >
                    <TextField
                        required
                        label="URL"
                        variant="filled"
                        placeholder="https://coolsite.com"
                        value={newSiteURL}
                        onChange={(e) => {
                            setNewSiteURL(e.target.value);
                        }}
                    />
                </InputModal>
                <InputModal 
                    view={modals.addWebhook} 
                    title={"Add Webhook"}
                    onCancel={() => {closeModal("addWebhook")}}
                    onConfirm={() => {
                        addWebhook(newWebhookURL, newWebhookFeed);
                        closeModal("addWebhook");
                        setNewWebhookURL('');
                    }}
                >
                    <TextField
                        required
                        label="URL"
                        variant="filled"
                        placeholder="https://discord.com/api/webhooks/123456789012345678/abcdefghijklmnopqrstuvwxyz"
                        value={newWebhookURL}
                        onChange={(e) => {
                            setNewWebhookURL(e.target.value);
                        }}
                    />
                </InputModal>
                <Dialog open={modals.createFeed} onClose={() => closeModal("createFeed")}>
                    <DialogTitle>Create Feed</DialogTitle>
                    <DialogContent>

                    <Popover
                        open={Boolean(colorPickerAnchor)}
                        onClose={handleCloseColorPicker}
                        anchorReference="anchorPosition"
                        anchorPosition={
                            colorPickerAnchor !== null
                            ? { top: colorPickerAnchor.mouseY, left: colorPickerAnchor.mouseX }
                            : undefined
                        }
                        >
                        <HexColorPicker color={newFeedColor} onChange={handleColorChange} />
                        <p style={{ padding: "5px", textAlign: "center" }}>{newFeedColor}</p>
                    </Popover>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-6 mb-8">                     
                        <TextField
                            required
                            error={nameError}
                            helperText={nameError ? "Name is required" : ""}
                            label="Name"
                            variant="filled"
                            placeholder="cool feed name"
                            value={newFeedName}
                            onChange={(e) => {
                                setNameError(false);
                                setNewFeedName(e.target.value);
                            }}
                        />

                        <div className="flex flex-col gap-2">
                            <div className="flex items-center gap-3">
                                <TextField
                                    required
                                    error={colorError}
                                    helperText={colorError ? "Valid color required" : ""}
                                    label="color"
                                    variant="filled"
                                    slotProps={{
                                        input: {
                                            startAdornment: <InputAdornment position="start"><FontAwesomeIcon icon={faHashtag}/></InputAdornment>,
                                            endAdornment: (
                                                <InputAdornment position="end" style={{ display: "flex", gap: "15px"}}>
                                                    <IconButton onClick={handleOpenColorPicker} edge="end">
                                                        <FontAwesomeIcon icon={faEyeDropper}/>
                                                    </IconButton>

                                                    <div
                                                        style={{
                                                            width: "28px",
                                                            height: "28px",
                                                            borderRadius: "50%",
                                                            backgroundColor: newFeedColor || "#7a8aff",
                                                            border: "1px solid #555",
                                                        }}
                                                    />
                                                </InputAdornment>
                                            ),
                                        },
                                    }}
                                    placeholder="enter hex color"
                                    value={newFeedColor?.startsWith("#") ? newFeedColor?.slice(1) : newFeedColor}
                                    onChange={(e) => {
                                        let value = e.target.value;
                                        if(value.startsWith('#')) value = value.slice(1);
                                        if (/^[0-9A-Fa-f]{0,6}$/.test(value)) {
                                            setNewFeedColor("#" + value);
                                            setColorError(false);
                                        }
                                    }}
                                />
                            </div>
                        </div>
                    </div>

                    <TextField
                        label="Description"
                        variant="filled"
                        multiline
                        placeholder="blah blah blah"
                        maxRows={6}
                        style={{ width: "100%"}}
                        onChange={(e) => setNewFeedDescription(e.target.value)}
                    />
                    </DialogContent>
                    <DialogActions>
                        <Button variant="contained" onClick={() => handleCreateFeed()}>Create</Button>
                        <Button 
                            variant="contained" 
                            onClick={() =>  closeModal("createFeed")}
                            sx={{
                                backgroundColor: "rgb(255, 0, 0)",
                                "&:hover": { backgroundColor: "rgb(148, 0, 0)" },
                                color: "white",
                            }}
                        >Cancel</Button>
                    </DialogActions>
                </Dialog>

                <PrimarySearchAppBar
                    searchValue={searchKeywords}
                    onSearchChange={(e) => setSearchKeywords(e.target.value)}
                    feedName={selectedFeed ? feeds.find(f => f._id === selectedFeed)?.name : null}
                    feedPosts={filteredPosts}
                    selectedFeed={selectedFeed}
                    loading={loadingFeeds}
                />

                <div style={{ flex: 1, overflowY: 'auto', padding: "0 20px 0 0", margin: '10px auto', width: '100%' }}>

                    {loadingFeeds && <LinearProgress />}

                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(4, 1fr)",
                            gap: "16px",
                            width: "100%"
                        }}
                    >
                        {!loadingFeeds &&
                            filteredPosts?.map((post, postIndex) => (
                                <DesignedCard
                                    key={postIndex}
                                    imgSrc={post.image}
                                    title={post.title}
                                    href={post.href}
                                    keyWords={searchKeywords}
                                />
                            ))
                        }
                    </div>
                </div>
            </div>
        </div>
    );
}