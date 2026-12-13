import {
    Box,
    TextField,
    Button,
    List,
    ListItemButton,
    LinearProgress,
    CircularProgress,
    Tooltip,
    Menu,
    MenuItem,
    Divider
} from '@mui/material';
import { styled, alpha } from '@mui/material/styles';


import { useEffect, useState } from 'react';

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome" 
import { 
    faPlus,
    faTrash,
    faEllipsisVertical
} from '@fortawesome/free-solid-svg-icons';



import { motion, AnimatePresence } from 'framer-motion';


const StyledMenu = styled((props) => (
    <Menu
        elevation={0}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        {...props}
    />
))(({ theme }) => ({
    '& .MuiPaper-root': {
        borderRadius: 6,
        marginTop: theme.spacing(1),
        minWidth: 180,
        backgroundColor: '#2a2a2a',
    },
}));

export default function Sidebar ({ 
    setUrl, 
    setSelectedFeed, 
    selectedFeed, 
    selectFeed, 
    feeds, 
    sites,
    url,
    loading,
    onOpenCreateFeed,
    onDeleteFeed,
    onSiteAddition,
    onDeleteSite,
    onWebhookAddition
}) {
    
    const [addFormVissibility, setAddFormVissibility] = useState(false);
    const [hoveredFeed, setHoveredFeed] = useState(null);
    const [hoveredSite, setHoveredSite] = useState(null);
    const [menuFeedId, setMenuFeedId] = useState(null);

    const [menuPosition, setMenuPosition] = useState(null);
    const open = Boolean(menuPosition);

    const handleMenuClick = (e, id) => {
        e.stopPropagation();
        setMenuPosition({ top: e.clientY - 20, left: e.clientX + 210 });
        setMenuFeedId(id);
    };

    const handleClose = () => {
        setMenuPosition(null);
        setMenuFeedId(null);
    };

    const hasFeeds = feeds.length > 0;

    const Feeditem = ({ id, active, name, feeds, color, onClick}) => {
        return (
            <div>
                <div className={`feed-item ${active ? "active" : ""}`} 
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        padding: "6px 14px",
                        cursor: "pointer",
                        // marginBottom: "10px"
                        
                    }}
                    onMouseEnter={() => setHoveredFeed(id)}
                    onMouseLeave={() => setHoveredFeed(null)}
                    onClick={onClick}
                >
                    <div style={{ background: `${color || "#252535"} `}} className='feed-avatar'>
                        {name[0]}
                    </div>
                    <span className='feed-name'>
                        {name}
                    </span>
    {/* 
                    <span className='feed-count'>
                        {feeds?.length}
                    </span> */}


                    <AnimatePresence mode="wait">
                        {hoveredFeed === id || menuFeedId === id ? (
                            <motion.div
                                key="icons"
                                initial={{ opacity: 0, x: 10 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 10 }}
                                transition={{ duration: 0.15 }}
                                style={{ display: 'flex', gap: '8px', marginLeft: 'auto' }}
                                onMouseEnter={() => setHoveredFeed(id)}

                            >
                                <Tooltip title="Options">
                                    <div
                                        onClick={(e) => { 
                                            e.stopPropagation();
                                            handleMenuClick(e, id);
                                            setHoveredFeed(null)
                                        }} 
                                        className='icon-btn icon-btn-add'
                                        style={{ color: "#7a8aff", display: 'flex', alignItems: 'center' }}
                                    >
                                        <FontAwesomeIcon icon={faEllipsisVertical} />
                                    </div>                          
                                </Tooltip>
                                {/* <Tooltip title="Add Site">
                                    <FontAwesomeIcon 
                                        onClick={(e) => { 
                                            e.stopPropagation();
                                            onSiteAddition(hoveredFeed);
                                            setHoveredFeed(null)
                                            // onDeleteFeed(hoveredFeed);
                                        }} 
                                        className='icon-btn icon-btn-add' 
                                        style={{ color: "#7a8aff" }} 
                                        icon={faPlus} 
                                    />                           
                                </Tooltip> */}

                                {/* <Tooltip title="Delete Feed">
                                    <FontAwesomeIcon 
                                        onClick={(e) => { 
                                            e.stopPropagation();
                                            onDeleteFeed(hoveredFeed);
                                            setHoveredFeed(null);
                                        }} 
                                        className='icon-btn' 
                                        style={{ color: "#aa4444" }} 
                                        icon={faTrash} 
                                    />                           
                                </Tooltip> */}
                            </motion.div>
                        ) : (
                            <motion.span
                                key="count"
                                // initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -10 }}
                                transition={{ duration: 0.15 }}
                                className='feed-count'
                            >
                                {feeds?.length}
                            </motion.span>
                        )}
                    </AnimatePresence>
                    
                </div>
                    { active && !loading && (
                        <div style={{ padding: "10px", marginLeft: "40px"}}>        
                        {
                            sites.map((site, siteIndex) => {
                                const name = new URL(site.url).hostname;
                                return (
                                    <div 
                                    onMouseEnter={() => { setHoveredSite(site._id); setHoveredFeed(null);}}
                                    onMouseLeave={() => setHoveredSite(null)}

                                    style={{ 
                                        alignItems: "center",
                                        gap: "8px",
                                        padding: "6px 14px",
                                        cursor: "pointer",
                                        display: "flex"
                                        }}
                                    >

                                        <div style={{ background: `${color || "#252535"} `}} className='feed-avatar'>
                                            {name[0]}
                                        </div>
                                        <span className='feed-name'>
                                            {name}
                                        </span>


                                        <AnimatePresence mode="wait">
                                            {hoveredSite === site._id && (
                                                <motion.div
                                                    key="icons"
                                                    initial={{ opacity: 0, x: 10 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    exit={{ opacity: 0, x: 10 }}
                                                    transition={{ duration: 0.15 }}
                                                    style={{ display: 'flex', gap: '8px', marginLeft: 'auto' }}
                                                >
                                                    <Tooltip title="Delete Site">
                                                        <FontAwesomeIcon 
                                                            onClick={(e) => { 
                                                                e.stopPropagation();
                                                                onDeleteSite(site._id);
                                                                setHoveredSite(null)
                                                                // console.log("DeleteFeedClicked");
                                                            }} 
                                                            className='icon-btn' 
                                                            style={{ color: "#aa4444" }} 
                                                            icon={faTrash} 
                                                        />                           
                                                    </Tooltip>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                )
                            })
                        }            
                        </div>
                    )}
            </div>
        )
    }


    const AddFeedButton = () => {
        return (
            <div>
                {
                    !addFormVissibility ? (
                        <Button onClick={() => setAddFormVissibility(!addFormVissibility)} style={{ marginTop: '10px', width: "100%"}} variant="contained">Add Feed</Button>
                    ) : (
                        loading ? (
                            <LinearProgress />
                        ) : (
                            <div>
                                <TextField
                                    required
                                    label="URL"
                                    variant="outlined"
                                    // helperText="Enter URL here..."
                                    style={{ marginTop: '10px', width: "100%"}}
                                    onChange={(e) => setUrl(e.target.value)}
                                />
                                <div style={{display: "flex", gap: "5px"}}>
                                    
                                    <Button
                                        style={{ marginTop: '10px', width: "100%" }}
                                        variant="contained"
                                    >
                                        Add Feed
                                    </Button>            
                                    <Button onClick={() => setAddFormVissibility(false)} style={{ marginTop: '10px', width: "50%"}} variant="contained">Cancel</Button>
                                </div>
    
                            </div>
                        )
                        
                    )
                }
            </div>
        )
    }
    
    return (
        <div style={{
            width: '320px',
            minWidth: '220px',
            height: '100vh',
            display: 'flex',
            flexDirection: 'column',
            borderRight: '1px solid #333'
        }}>


            <div className="sidebar-header">
                <h2>Feeds</h2>
                <Tooltip title="Add Feed">
                    <FontAwesomeIcon onClick={(e) => {onOpenCreateFeed()}} className='icon-btn icon-btn-add' style={{ color: "#7a8aff" }} icon={faPlus} />
                </Tooltip>
            </div>

                <StyledMenu
                    anchorReference="anchorPosition"
                    anchorPosition={menuPosition}
                    open={open}
                    onClose={handleClose}
                >
                    <MenuItem onClick={() => { onSiteAddition(menuFeedId); handleClose(); }}>Add Site</MenuItem>
                    <MenuItem onClick={() => { onDeleteFeed(menuFeedId); handleClose(); }}>Delete Feed</MenuItem>
                    <MenuItem onClick={() => { onWebhookAddition(menuFeedId); handleClose(); }}>Add Webhook</MenuItem>
                    <Divider sx={{ my: 0.5 }} />
                    <MenuItem onClick={() => { handleClose(); }}>More</MenuItem>
                </StyledMenu >

            <div className='feed-list' style={{ flex: 1, overflowY: 'auto' }}>
                {!loading && !hasFeeds ? (
                    <div style={{
                        height: "100%",
                        display: "flex",
                        flexDirection: "column",
                        textAlign: "center",
                        padding: "20px",
                        color: "#888"
                    }}>
                        <h3 style={{ marginBottom: "8px" }}>No feeds yet</h3>
                        <p style={{ fontSize: "14px" }}>
                            Add your first RSS feed to get started
                        </p>
                    </div>
                ) : (
                    feeds.map((feed, idx) => (
                        <Feeditem
                            key={idx}
                            id={feed._id}
                            active={selectedFeed === feed._id}
                            name={feed.name}
                            feeds={feed.sites}
                            color={feed.color}
                            onClick={() => {
                                if(selectedFeed === feed._id) return;
                                                                
                                setSelectedFeed(feed._id);
                                selectFeed(feed);
                            }}
                        />
                    ))
                    
                )}

 

                {/* {!hasFeeds ? (
                    <div style={{
                        height: "100%",
                        display: "flex",
                        flexDirection: "column",
                        textAlign: "center",
                        padding: "20px",
                        color: "#888"
                    }}>
                        <h3 style={{ marginBottom: "8px" }}>No feeds yet</h3>
                        <p style={{ fontSize: "14px" }}>
                            Add your first RSS feed to get started
                        </p>
                        <AddFeedButton />
                    </div>
                ) : (
                    Object.entries(feeds).map(([feedUrl, feedData]) => (
                        <Feeditem 
                            key={feedUrl}
                            active={selectedUrl === feedUrl} 
                            name={new URL(feedUrl).hostname} 
                            feeds={feedData.posts}
                            onClick={() => setSelectedUrl(feedUrl)}
                        />
                    ))
                )} */}

            </div>
{/*             
            <div className="feed-bottom" style={{display: `${hasFeeds ? "block" : "none"}`, marginTop: "auto", padding: "5px"}}>
                <AddFeedButton />
            </div> */}

        </div>
    )
}