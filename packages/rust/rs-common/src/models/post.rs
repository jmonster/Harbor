use std::fmt;

use crate::models::protos_v2::Post;
use crate::models::validate::{self, SliceConfig, SliceError, StringConfig, StringError, Validate};
use crate::models::{attributed_to, event_key, image_set, link, post_reply};

impl Validate for Post {
    type Error = ValidationError;

    fn validate_check<E, F>(&self, errors: &mut Vec<E>, map_err: F)
    where
        F: Fn(Self::Error) -> E,
    {
        let Post {
            text,
            reply,
            images,
            quote,
            links,
            labels,
            attributed_to,
            media,
        } = self;
        validate::string(
            text,
            errors,
            |err| map_err(ValidationError::Text(err)),
            StringConfig {
                max_len: Some(2000),
                ..Default::default()
            },
        );
        if let Some(reply) = reply {
            reply.validate_check(errors, |err| map_err(ValidationError::Reply(err)));
        }
        validate::slice2(
            images,
            errors,
            |err| map_err(ValidationError::ImageSet(err)),
            |index, error| map_err(ValidationError::ImageSetItem { index, error }),
            SliceConfig {
                max_len: Some(4),
                ..Default::default()
            },
            |image_set, errors, map_err| image_set.validate_check(errors, map_err),
        );
        if let Some(quote) = quote {
            quote.validate_check(errors, |err| map_err(ValidationError::Quote(err)));
        }
        validate::slice2(
            links,
            errors,
            |err| map_err(ValidationError::Links(err)),
            |index, error| map_err(ValidationError::LinksItem { index, error }),
            SliceConfig {
                max_len: Some(10),
                ..Default::default()
            },
            |link, errors, map_err| link.validate_check(errors, map_err),
        );
        validate::slice2(
            labels,
            errors,
            |err| map_err(ValidationError::Labels(err)),
            |index, error| map_err(ValidationError::LabelsItem { index, error }),
            SliceConfig {
                max_len: Some(10),
                ..Default::default()
            },
            |label, errors, map_err| {
                validate::string(
                    label,
                    errors,
                    map_err,
                    StringConfig {
                        max_len: Some(200),
                        ..Default::default()
                    },
                )
            },
        );
        validate::slice2(
            attributed_to,
            errors,
            |err| map_err(ValidationError::AttributedTo(err)),
            |index, error| map_err(ValidationError::AttributedToItem { index, error }),
            SliceConfig {
                max_len: Some(10),
                ..Default::default()
            },
            |attributed_to, errors, map_err| attributed_to.validate_check(errors, map_err),
        );
        if let Some(media) = media {
            if let Err(err) = validate_media(media) {
                errors.push(map_err(ValidationError::Media(err)));
            }
        }
    }
}

/// Largest info dictionary a post carries: a v2 info dictionary holds a file
/// tree and one 32-byte root per file, not piece hashes.
const MAX_MEDIA_INFO: usize = 64 * 1024;
const MAX_MEDIA_FILES: usize = 16;

fn validate_media(media: &crate::models::protos_v2::Media) -> Result<(), MediaError> {
    if media.info.is_empty() || media.info.len() > MAX_MEDIA_INFO {
        return Err(MediaError::InfoSize);
    }
    if media.files.is_empty() || media.files.len() > MAX_MEDIA_FILES {
        return Err(MediaError::FileCount);
    }
    for file in &media.files {
        if file.path.is_empty() || file.path.len() > 1024 || file.mime_type.len() > 255 || file.codecs.len() > 255 {
            return Err(MediaError::FileField);
        }
        if file.role != "original" && file.role != "stream" {
            return Err(MediaError::Role);
        }
        if file.width < 0 || file.height < 0 || file.duration_ms < 0 {
            return Err(MediaError::FileField);
        }
    }
    Ok(())
}

#[derive(Debug)]
#[cfg_attr(feature = "uniffi", derive(uniffi::Enum))]
#[cfg_attr(feature = "uniffi", uniffi(name = "PostMediaError"))]
pub enum MediaError {
    InfoSize,
    FileCount,
    FileField,
    Role,
}

impl fmt::Display for MediaError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(match self {
            MediaError::InfoSize => "info dictionary is empty or too large",
            MediaError::FileCount => "has no files or too many",
            MediaError::FileField => "has a file field out of range",
            MediaError::Role => "has a file role other than original or stream",
        })
    }
}

#[derive(Debug)]
#[cfg_attr(feature = "uniffi", derive(uniffi::Enum))]
#[cfg_attr(feature = "uniffi", uniffi(name = "PostValidationError"))]
pub enum ValidationError {
    Text(validate::StringError),
    Reply(post_reply::ValidationError),
    ImageSet(SliceError),
    ImageSetItem {
        index: u32,
        error: image_set::ValidationError,
    },
    Quote(event_key::ValidationError),
    Links(SliceError),
    LinksItem {
        index: u32,
        error: link::ValidationError,
    },
    Labels(SliceError),
    LabelsItem {
        index: u32,
        error: StringError,
    },
    AttributedTo(SliceError),
    AttributedToItem {
        index: u32,
        error: attributed_to::ValidationError,
    },
    Media(MediaError),
}

impl fmt::Display for ValidationError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            ValidationError::Text(err) => write!(f, "text {err}"),
            ValidationError::Reply(err) => write!(f, "reply {err}"),
            ValidationError::ImageSet(err) => write!(f, "image set {err}"),
            ValidationError::ImageSetItem { index, error } => {
                write!(f, "image set {index}-th {error}")
            }
            ValidationError::Quote(err) => write!(f, "quote {err}"),
            ValidationError::Links(err) => write!(f, "links {err}"),
            ValidationError::LinksItem { index, error } => write!(f, "links {index}-th {error}"),
            ValidationError::Labels(err) => write!(f, "labels {err}"),
            ValidationError::LabelsItem { index, error } => write!(f, "labels {index}-th {error}"),
            ValidationError::AttributedTo(err) => write!(f, "attributed to {err}"),
            ValidationError::AttributedToItem { index, error } => {
                write!(f, "attributed to {index}-th {error}")
            }
            ValidationError::Media(err) => write!(f, "media {err}"),
        }
    }
}
